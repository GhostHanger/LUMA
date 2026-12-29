'use strict'

// Standalone GIF89a export for the sampled LED.gif() timeline, including stills.
globalThis.LumaGIF = (() => {
  const pitch = 11

  function validate({width,height,brightness,color,frames,delays}) {
    if (![44,48].includes(width) || height !== width/4 ||
        typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color) ||
        !Number.isInteger(brightness) || brightness < 1 || brightness > 100)
      throw new Error('Größe, Farbe oder Helligkeit der GIF-Vorschau ist ungültig.')
    if (Array.isArray(frames) && frames.length >= 1 && frames.length <= 240 &&
        Array.isArray(delays) && delays.length === frames.length) {
      for (let i=0; i<frames.length; i++) {
        const frame = frames[i], delay = delays[i]
        if (typeof frame !== 'string' || frame.length !== width*height || /[^01]/.test(frame) ||
            !Number.isInteger(delay) || delay < 1 || delay > 65535)
          throw new Error('Ungültiges LED-Bild oder ungültige Anzeigedauer.')
      }
    } else throw new Error('Das GIF benötigt 1 bis 240 LED-Bilder mit jeweils einer Anzeigedauer.')
  }

  function renderer({width,height,color,brightness},palette) {
    const tint = color.slice(1).match(/../g).map(hex => parseInt(hex,16))
    const power = brightness/100, radius = .37*pitch
    const core = .32*Math.min(1,4*power)+power*.68
    const pixels = new Uint8Array(width*height*pitch*pitch)
    const tiles = new Map()
    // Merge nearly indistinguishable shades of this one LED tint into the
    // global palette. Reusing the same indices avoids flicker between frames.
    function shade([r,g,b]) {
      let nearest = 0, distance = Infinity
      for (let i=0; i<palette.length; i+=3) {
        const d = (r-palette[i])**2 + (g-palette[i+1])**2 + (b-palette[i+2])**2
        if (d < distance) { nearest = i/3; distance = d }
        if (d < 12) return nearest
      }
      if (palette.length === 768) return nearest
      palette.push(Math.round(r),Math.round(g),Math.round(b))
      return palette.length/3-1
    }

    // The radial glow extends into adjacent cells. Draw the nine diodes in
    // the same order as the preview, once per distinct 3x3 neighbourhood.
    const mix = (a,b,t) => a.map((v,i) => v+(b[i]-v)*t)
    const coverage = (distance,r) => Math.max(0,Math.min(1,r+.5-distance))
    function tile(mask) {
      if (tiles.has(mask)) return tiles.get(mask)
      const image = new Uint8Array(pitch*pitch)
      for (let y=-5; y<=5; y++) for (let x=-5; x<=5; x++) {
        let rgb = [15,16,19]
        for (let k=0; k<9; k++) {
          const dx = x-(k%3-1)*pitch, dy = y-(Math.floor(k/3)-1)*pitch
          const d = Math.hypot(dx,dy)
          if (mask & (1<<k)) {
            const t = d/(1.41*pitch)
            if (t >= 1) continue
            const glow = t < .32 ? 192-95*t/.32 : t < .62 ? 97-64*(t-.32)/.30 : 33*(1-t)/.38
            rgb = mix(rgb,tint,power*glow/255)
            rgb = mix(rgb,tint,core*coverage(d,radius))
            rgb = mix(rgb,[255,255,255],power*.19*coverage(d,radius*.72))
          } else if (k === 4) {
            rgb = mix(rgb,[36,38,43],coverage(d,radius))
            rgb = mix(rgb,[46,48,54],coverage(Math.hypot(dx+.5,dy+.5),radius*.7))
          }
        }
        image[(y+5)*pitch+x+5] = shade(rgb)
      }
      tiles.set(mask,image)
      return image
    }

    return frame => {
      const stride = width*pitch
      for (let y=0; y<height; y++) for (let x=0; x<width; x++) {
        let mask = 0
        for (let k=0; k<9; k++) {
          const col = x+k%3-1, row = y+Math.floor(k/3)-1
          if (col >= 0 && col < width && frame[row*width+col] === '1') mask |= 1<<k
        }
        const cell = tile(mask)
        let base = (stride*y+x)*pitch
        for (let j=0; j<cell.length; j+=pitch, base+=stride)
          pixels.set(cell.subarray(j,j+pitch),base)
      }
      return pixels
    }
  }

  // GIF LZW codes are packed least significant bit first. The decoder adds
  // entries one code later, so change bit width *after* writing a boundary code.
  function compress(pixels,out,dictionary,keys) {
    const clear = 256, end = 257
    let bits = 9, next = 258, pending = 0, count = 0
    const bytes = []
    // Index by (prefix, next pixel) and clear only the used entries.
    function reset() {
      for (let i=258; i<next; i++) dictionary[keys[i]] = 0
      next = 258
      bits = 9
    }
    function write(code) {
      pending |= code << count
      count += bits
      while (count >= 8) {
        bytes.push(pending & 255)
        pending >>>= 8
        count -= 8
      }
      if (next === 1<<bits && bits < 12) bits++
    }
    write(clear)
    let prefix = pixels[0]
    for (let i=1; i<pixels.length; i++) {
      const key = prefix*256+pixels[i], code = dictionary[key]
      if (code) { prefix = code; continue }
      write(prefix)
      if (next < 4096) {
        keys[next] = key
        dictionary[key] = next++
      } else { write(clear); reset() }
      prefix = pixels[i]
    }
    write(prefix)
    write(end)
    reset()
    if (count) bytes.push(pending)
    out.push(8)
    for (let i=0; i<bytes.length; i+=255)
      out.push(Math.min(255,bytes.length-i),...bytes.slice(i,i+255))
    out.push(0)
  }

  function encode(payload) {
    validate(payload)
    const {width,height,frames,delays} = payload
    const palette = [15,16,19], draw = renderer(payload,palette)
    const word = n => [n & 255,n >> 8]
    const size = [...word(width*pitch),...word(height*pitch)]
    const ascii = s => Array.from(s,c => c.charCodeAt(0))
    const header = [...ascii('GIF89a'),...size,0xf7,0,0]
    const loop = [0x21,0xff,11,...ascii('NETSCAPE2.0'),3,1,0,0,0]
    const dictionary = new Uint16Array(4096*256), keys = new Uint32Array(4096)
    const images = frames.map((frame,i) => {
      const image = [0x21,0xf9,4,4,...word(delays[i]),0,0,0x2c,0,0,0,0,...size,0]
      compress(draw(frame),image,dictionary,keys)
      return Uint8Array.from(image)
    })
    const chunks = [header,Uint8Array.from(palette),new Uint8Array(768-palette.length),loop,...images,[0x3b]]
    const gif = new Uint8Array(chunks.reduce((size,chunk) => size+chunk.length,0))
    let offset = 0
    for (const chunk of chunks) { gif.set(chunk,offset); offset += chunk.length }
    return gif
  }

  return {encode}
})()
