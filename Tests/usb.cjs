// All devices, events and timers are synthetic. No USB access or browser required.
const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
require('./load.js')
const script = fs.readFileSync(path.join(__dirname, '../Web/badge-hid.js'), 'utf8')
const ids = { vendorId: 0x0416, productId: 0x5020 }
const report = (bytes = 64, reportId = 0) => ({
  reportId, items: [{ reportSize: 8, reportCount: bytes }]
})

function badge(productName = 'CH583', overrides = {}) {
  return {
    ...ids, productName,
    collections: [{ usagePage: 0xff00, usage: 1, inputReports: [report()],
      outputReports: [report()], ...overrides }],
    opened: false, opens: 0, closes: 0, writes: [],
    async open() { this.opens++; this.opened = true },
    async sendReport(id, data) {
      assert.equal(this.opened, true)
      assert.equal(id, 0)
      assert.equal(data.byteLength, 64)
      this.writes.push(Buffer.from(data))
    },
    async close() { this.closes++; this.opened = false }
  }
}

function browser(...devices) {
  const listeners = {}
  const hid = {
    devices, selected: [], requests: [],
    async getDevices() { return this.devices },
    async requestDevice({ filters }) {
      this.requests.push(...filters)
      this.devices.push(...this.selected)
      return this.selected
    },
    addEventListener(type, fn) { listeners[type] = fn },
    async emit(type, device) { await listeners[type]({ type, device }) }
  }
  const delays = [], statuses = []
  const navigator = { hid }
  const context = {
    navigator, atob, DOMException,
    setTimeout(fn, ms) { delays.push(ms); queueMicrotask(fn) }
  }
  vm.runInNewContext(script, context)
  const api = context.LumaHID
  const start = () => api.start(status => statuses.push(status))
  return { api, navigator, hid, start, delays, statuses }
}

function sample(width = 44, tiles = 6, mode = 5) {
  const record = Buffer.alloc(Math.ceil((64 + tiles * width / 4) / 64) * 64)
  record.write('wang')
  record[8] = 0x70 | mode
  record.writeUInt16BE(tiles, 16)
  return record
}
const message = (connection, record = sample(), width = 44) => ({
  connection, width, bytes: record.toString('base64')
})

test('unsupported and blocked contexts keep editing available without a USB prompt', async () => {
  for (const context of [
    {}, { isSecureContext: false, navigator: browser().navigator },
    { navigator: { hid: { getDevices() {} } } },
    { navigator: { get hid() { throw new DOMException('Blocked', 'SecurityError') } } }
  ]) {
    vm.runInNewContext(script, context)
    const api = context.LumaHID
    assert.equal(api.isSupported, false)
    assert.equal((await api.start(() => {})).state, 'unsupportedBrowser')
    await assert.rejects(api.choose(), /WebHID/)
    await assert.rejects(api.send(message('')), /WebHID/)
  }
  const { hid, api, start } = browser()
  hid.getDevices = async () => { throw new Error('denied') }
  hid.requestDevice = hid.getDevices
  assert.equal((await start()).state, 'unavailable')
  await assert.rejects(api.choose(), /blockiert/)
})

test('only an explicit click requests permission, cancellation is recoverable', async () => {
  const { api, hid, start } = browser()
  assert.equal((await start()).state, 'permission')
  assert.equal(hid.requests.length, 0)
  const cancelled = api.choose()
  assert.deepEqual({ ...hid.requests[0] }, ids)
  await assert.rejects(cancelled, { name: 'AbortError' })
  hid.selected = [badge('CH546')]
  const status = await api.choose()
  assert.equal(status.state, 'ready')
  assert.equal(status.model, 'CH546')
  assert.equal(status.count, 1)
  assert.ok(status.connection)
  assert.equal(hid.selected[0].opens, 0)
})

test('only a verified interface counts, including the two LS32 name variants', async () => {
  const foreign = [
    badge('USB Keyboard'), badge('MM32 Custom HID'), badge('CH583 Mouse'),
    badge('CH546', { usage: 2 }), badge('CH583', { usagePage: 1 }),
    badge('CH583', { inputReports: [report(32)] }),
    ...[[], [report(32)], [report(65)], [report(64, 1)], [report(), report(64, 1)]]
      .map(outputReports => badge('LS32 Custm HID', { outputReports }))
  ]
  for (const device of foreign) assert.equal((await browser(device).start()).state, 'unsupported')
  assert.equal((await browser({ ...badge(), vendorId: 1 }).start()).state, 'permission')
  assert.equal((await browser({ ...badge(), productId: 2 }).start()).state, 'permission')
  for (const name of ['LS32 Custm HID', '  ls32 custom hid  ']) {
    const split = { reportId: 0, items: [{ reportSize: 1, reportCount: 8 }, ...report(63).items] }
    const device = badge(name, { usage: 42, inputReports: [], outputReports: [split],
      children: [{ outputReports: [split] }] })
    const result = await browser(...foreign, device).start()
    assert.equal(result.model, 'LS32')
    assert.equal(result.count, 1)
  }
  const multiple = await browser(...foreign, badge(), badge()).start()
  assert.equal(multiple.state, 'multiple')
  assert.equal(multiple.count, 2)
  assert.equal(multiple.connection, '')
})

test('a different badge, replug or multiple badges invalidate confirmation before open', async () => {
  const first = badge(), second = badge()
  const { api, hid, start, statuses } = browser(first)
  const original = await start()
  hid.devices = []
  await hid.emit('disconnect', first)
  assert.equal(statuses.at(-1).state, 'missing')
  hid.devices = [first]
  await hid.emit('connect', first)
  const again = statuses.at(-1)
  assert.notEqual(original.connection, again.connection)
  await assert.rejects(api.send(message(original.connection)), /geändert/)
  hid.devices = [second] // Recheck even if a disconnect event did not arrive.
  await assert.rejects(api.send(message(again.connection)), /geändert/)
  const fresh = statuses.at(-1)
  hid.devices.push(first)
  await assert.rejects(api.send(message(fresh.connection)), /geändert/)
  assert.equal(first.opens + second.opens, 0)
})

test('a concurrent device change invalidates an unfinished preflight scan', async () => {
  const first = badge(), second = badge()
  const { api, start, hid } = browser(first)
  const { connection } = await start()
  const scans = []
  hid.getDevices = () => new Promise(resolve => scans.push(resolve))
  const sending = api.send(message(connection))
  const changed = hid.emit('connect', second)
  scans[0]([first])
  await assert.rejects(sending, /geändert/)
  scans[1]([first, second])
  await changed
  assert.equal(first.opens + second.opens, 0)
})

test('invalid playlists are rejected before opening a device', async () => {
  const device = badge()
  const { api, start } = browser(device)
  const { connection } = await start()
  const invalid = [Buffer.alloc(64), sample().subarray(0, 191), sample(44, 7), sample(44, 12, 4),
    sample(44, 744), sample(44, 0), Buffer.concat([sample(), Buffer.alloc(64)])]
  for (const [index, value] of [[0, 0], [4, 1], [5, 0xff], [8, 9], [8, 0x84], [17, 0], [21, 5]]) {
    const bad = sample()
    bad[index] = value
    invalid.push(bad)
  }
  for (const record of invalid) await assert.rejects(api.send(message(connection, record)), /Playlist/)
  await assert.rejects(api.send(message(connection, sample(), 45)), /Playlist/)
  await assert.rejects(api.send({ connection, width: 44, bytes: '!!!' }), /Playlist/)
  assert.equal(device.opens, 0)
})

for (const width of [44, 48]) {
  test(width + ' columns: real compiler output, every mode and maximum payload transfer byte for byte', async () => {
    const device = badge(), { api, start, delays } = browser(device)
    const { connection } = await start()
    const project = { version: 1, title: 'Test', color: 'Grün', brightness: 25, w: width, h: width / 4,
      items: [LED.item({ text: 'HALLO' }), LED.item({ text: 'A', effect: 'left' })] }
    const compiled = LED.compile(project)
    assert.equal(compiled.issue, '')
    const records = [Buffer.from(compiled.bytes), sample(width, Math.floor(8128 / (width / 4)), 0)]
    for (let mode = 0; mode <= 8; mode++) records.push(sample(width, mode < 2 ? 7 : 6, mode))
    for (const record of records) {
      const progress = []
      await api.send(message(connection, record, width), n => progress.push(n))
      assert.deepEqual(Buffer.concat(device.writes.splice(0)), record)
      assert.deepEqual(delays.splice(0), Array(record.length / 64).fill(100))
      assert.deepEqual(progress, Array.from({ length: record.length / 64 },
        (_, i) => Math.floor((i + 1) * 100 / (record.length / 64))))
      assert.equal(device.opened, false)
    }
    assert.equal(device.closes, records.length)
  })
}

test('a failed write or unplug stops the transfer and releases the device', async () => {
  for (const unplug of [false, true]) {
    const device = badge(), { api, hid, start } = browser(device)
    const { connection } = await start()
    const progress = []
    device.sendReport = async function () {
      this.writes.push(1)
      if (!unplug) throw new Error('I/O')
      hid.devices = []
      await hid.emit('disconnect', this)
      return new Promise(() => {}) // A driver may never finish a pending report.
    }
    await assert.rejects(api.send(message(connection), n => progress.push(n)), /unterbrochen/)
    assert.equal(device.writes.length, 1)
    assert.deepEqual(progress, [])
    assert.equal(device.closes, 1)
  }
})

test('open failure and same-tab or cross-tab contention never interleave writes', async () => {
  const device = badge(), { api, start, navigator } = browser(device)
  const data = message((await start()).connection)
  const open = device.open
  device.open = async () => { throw new Error('occupied') }
  await assert.rejects(api.send(data), /Kein Zugriff/)
  device.open = open
  navigator.locks = { request: async (name, opts, fn) => fn(null) }
  await assert.rejects(api.send(data), /anderen Tab/)
  assert.equal(device.opens, 0)
  navigator.locks.request = async (name, opts, fn) => fn({})
  const writing = api.send(data)
  await assert.rejects(api.send(data), /bereits/)
  await assert.rejects(api.choose(), /bereits/)
  await writing
  assert.equal(device.opens, 1)
  assert.equal(device.closes, 1)
})
