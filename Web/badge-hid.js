// WebHID transport for the unnumbered 64-byte badge protocol.
;(() => {
  'use strict'
  const filter = { vendorId: 0x0416, productId: 0x5020 }
  const reportSize = 64
  function browserHID() {
    if (globalThis.isSecureContext === false) return
    try {
      const api = globalThis.navigator?.hid
      if (typeof api?.requestDevice === 'function' && typeof api.getDevices === 'function' &&
          typeof api.addEventListener === 'function') return api
    } catch { /* Access to navigator.hid itself may be restricted. */ }
  }
  const hid = browserHID()
  const isSupported = !!hid
  const unavailable = 'WebHID ist hier nicht verfügbar. Öffne Luma in Chrome oder Edge auf einem Computer über HTTPS oder localhost.'
  const interrupted = 'Die Übertragung wurde unterbrochen. Prüfe das USB-Kabel und übertrage die gesamte Playlist erneut.'
  const busy = 'Es läuft bereits eine USB-Aktion.'
  let notify = () => {}, watching = false, choosing = false, writing = false
  let current = null, status, nextConnection = 0, scanNumber = 0, cancelWrite

  function matches(device) {
    return device.vendorId === filter.vendorId && device.productId === filter.productId
  }

  function reportBits(report) {
    return report.items?.reduce((bits, item) => bits + item.reportSize * item.reportCount, 0)
  }

  function identify(device) {
    // Other products share these IDs. Top-level collections already include
    // report items from their children, and reportSize is measured in bits.
    const collections = device.collections ?? []
    const outputs = collections.flatMap(c => c.outputReports ?? [])
    if (outputs.length !== 1 || outputs[0].reportId !== 0 ||
        reportBits(outputs[0]) !== 8 * reportSize) return
    const name = (device.productName ?? '').trim().toUpperCase()
    // Original LS32 firmware spells "Custom" both ways and has a different usage.
    if (name === 'LS32 CUSTM HID' || name === 'LS32 CUSTOM HID') return 'LS32'
    if (name !== 'CH583' && name !== 'CH546') return
    if (!collections.some(c => c.usagePage === 0xff00 && c.usage === 1)) return
    const inputs = collections.flatMap(c => c.inputReports ?? [])
    if (Math.max(...inputs.map(reportBits)) === 8 * reportSize) return name
  }

  function publish(state, count = 0, model = '', device = null) {
    // The confirmation belongs to this particular uninterrupted connection.
    const connection = !device ? '' : device === current && model === status.model
      ? status.connection : String(++nextConnection)
    current = device
    status = Object.freeze({ state, count, model, connection })
    notify(status)
    return status
  }

  async function scan() {
    if (!isSupported) return publish('unsupportedBrowser')
    const id = ++scanNumber
    let devices
    try {
      devices = (await hid.getDevices()).filter(matches)
    } catch (error) {
      if (id !== scanNumber) return null
      const blocked = ['SecurityError', 'NotAllowedError'].includes(error?.name)
      return publish(blocked ? 'blocked' : 'unavailable')
    }
    // A superseded preflight must not authorise a write from a cached state.
    if (id !== scanNumber) return null
    // WebHID only exposes previously authorised devices.
    if (!devices.length) return publish(nextConnection ? 'missing' : 'permission')
    const verified = devices.map(device => ({device, model: identify(device)})).filter(d => d.model)
    if (!verified.length) return publish('unsupported', 0, devices[0].productName?.slice(0, 48))
    if (verified.length > 1) return publish('multiple', verified.length)
    return publish('ready', 1, verified[0].model, verified[0].device)
  }

  function deviceChanged(event) {
    if (!matches(event.device)) return
    // Invalidate immediately, even when the same object is reused on reconnect.
    if (event.type === 'disconnect' && event.device === current) {
      cancelWrite?.()
      publish('missing')
    }
    return scan()
  }

  async function start(onStatus) {
    notify = onStatus
    if (isSupported && !watching) {
      hid.addEventListener('connect', deviceChanged)
      hid.addEventListener('disconnect', deviceChanged)
      watching = true
    }
    return scan()
  }

  async function choose() {
    if (!isSupported) throw new Error(unavailable)
    if (choosing || writing) throw new Error(busy)
    choosing = true
    try {
      let chosen
      try {
        // Keep the browser's user activation from the original click.
        chosen = await hid.requestDevice({ filters: [filter] })
      } catch (error) {
        if (!['AbortError', 'NotFoundError'].includes(error.name)) {
          throw new Error('Der Browser hat den USB-Zugriff blockiert. Prüfe die Websiteberechtigungen für HID-Geräte.')
        }
      }
      if (!chosen?.length) throw new DOMException('Keine USB-Freigabe erteilt.', 'AbortError')
      return await scan()
    } finally {
      choosing = false
    }
  }

  function playlist(encoded, width) {
    const invalid = new Error('Die Playlist passt nicht zum Schild. Prüfe die Displaygröße und die Motive.')
    if (![44, 48].includes(width) || typeof encoded !== 'string' ||
        encoded.length > Math.ceil(8192 / 3) * 4) throw invalid
    let raw
    try { raw = atob(encoded) } catch { throw invalid }
    if (raw.length < 128 || raw.length > 8192 || raw.length % reportSize ||
        !raw.startsWith('wang\0')) throw invalid
    const bytes = Uint8Array.from(raw, c => c.charCodeAt(0))
    if (![0, 0x10, 0x20, 0x40].includes(bytes[5])) throw invalid
    let size = reportSize, finished = false
    for (let slot = 0; slot < 8; slot++) {
      const tiles = bytes[16 + slot * 2] * 256 + bytes[17 + slot * 2]
      if (!tiles) { finished = true; continue }
      const mode = bytes[8 + slot] & 15
      // Only horizontal scroll can use a partial frame. Animation uses multiples of six tiles.
      if (finished || mode > 8 || bytes[8 + slot] >= 128 ||
          (mode >= 2 && (mode === 5 ? tiles % 6 : tiles !== 6))) throw invalid
      size += tiles * (width / 4)
    }
    if (Math.ceil(size / reportSize) * reportSize !== bytes.length) throw invalid
    return bytes
  }

  async function transfer(data, connection, progress) {
    const device = current
    if (!device || !connection || status.connection !== connection ||
        (await scan())?.connection !== connection || current !== device || status.connection !== connection) {
      throw new Error('Die USB-Verbindung hat sich geändert. Prüfe das Schild und bestätige die Übertragung erneut.')
    }
    try {
      await device.open()
    } catch {
      throw new Error('Kein Zugriff auf das LED-Schild. Schließe andere LED-Apps und verbinde das Schild erneut.')
    }
    // A disconnected device might never settle its outstanding sendReport.
    const disconnected = new Promise((_, reject) => {
      cancelWrite = () => reject(new Error(interrupted))
    })
    try {
      for (let offset = 0; offset < data.length; offset += reportSize) {
        if (status.connection !== connection || !device.opened) throw new Error(interrupted)
        // ID zero is a separate argument. All 64 payload bytes belong to the badge.
        const writingReport = device.sendReport(0, data.subarray(offset, offset + reportSize))
        await Promise.race([writingReport, disconnected])
        await new Promise(resolve => setTimeout(resolve, 100))
        if (status.connection !== connection || !device.opened) throw new Error(interrupted)
        progress(Math.floor(100 * (offset + reportSize) / data.length))
      }
    } catch {
      throw new Error(interrupted)
    } finally {
      cancelWrite = null
      try { await device.close() } catch { /* The cable may already be disconnected. */ }
    }
  }

  async function send({ bytes, connection, width }, progressPercent = () => {}) {
    if (!isSupported) throw new Error(unavailable)
    if (choosing || writing) throw new Error(busy)
    const data = playlist(bytes, width)
    writing = true
    try {
      // Prevent interleaved writes from other Luma tabs on this origin.
      if (navigator.locks) {
        return await navigator.locks.request('luma-badge', { ifAvailable: true }, lock => {
          if (!lock) throw new Error('In einem anderen Tab läuft bereits eine Übertragung.')
          return transfer(data, connection, progressPercent)
        })
      }
      return await transfer(data, connection, progressPercent)
    } finally {
      writing = false
    }
  }

  globalThis.LumaHID = Object.freeze({ isSupported, start, choose, send })
})()
