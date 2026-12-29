'use strict'

const assert = require('node:assert/strict')
require('./load.js')
require('../Web/gif-encoder.js')

// Independent GIF decoder for these full-frame, global-palette images.
// Reconstruct strings rather than using the encoder's prefix/pixel table.
function unpack(bytes,size) {
  const table = Array.from({length:256},(_,i) => [i])
  const pixels = new Uint8Array(size)
  let bit = 0, width = 9, previous, offset = 0
  for (;;) {
    assert.ok(bit+width <= bytes.length*8, 'Missing GIF end code')
    const p = bit >> 3
    const data = bytes[p] | bytes[p+1]<<8 | bytes[p+2]<<16
    const code = (data >>> (bit%8)) & ((1<<width)-1)
    bit += width
    if (code === 257) break
    if (code === 256) {
      table.length = 258
      previous = null
      width = 9
      continue
    }
    const word = code === table.length ? previous.concat(previous[0]) : table[code]
    assert.ok(word,'Invalid LZW code')
    pixels.set(word,offset)
    offset += word.length
    if (previous && table.length < 4096) {
      table.push(previous.concat(word[0]))
      if (table.length === 2**width && width < 12) width++
    }
    previous = word
  }
  assert.equal(offset,size)
  return pixels
}

function decode(payload) {
  const gif = LumaGIF.encode(payload)
  assert.ok(gif instanceof Uint8Array)
  const data = Buffer.from(gif)
  let pos = 0
  const take = n => {
    const bytes = data.subarray(pos,pos+n)
    pos += n
    return bytes
  }
  const word = () => take(2).readUInt16LE()
  assert.equal(take(6).toString(),'GIF89a')
  const w = word(), h = word()
  assert.deepEqual([w,h],[payload.width*11,payload.height*11])
  assert.equal(take(3)[0],0xf7)
  const palette = take(768)
  assert.deepEqual([...take(3)],[0x21,0xff,11])
  assert.equal(take(11).toString(),'NETSCAPE2.0')
  assert.deepEqual([...take(5)],[3,1,0,0,0]) // Loop forever
  const frames = payload.delays.map(delay => {
    assert.deepEqual([...take(4)],[0x21,0xf9,4,4])
    assert.equal(word(),delay)
    assert.deepEqual([...take(7)],[0,0,0x2c,0,0,0,0])
    assert.deepEqual([word(),word()],[w,h])
    assert.deepEqual([...take(2)],[0,8])
    const blocks = []
    while (data[pos]) {
      const length = data[pos++]
      blocks.push(take(length))
    }
    assert.equal(data[pos++],0)
    const compressed = Buffer.concat(blocks)
    let pixels
    return (x,y) => {
      pixels ??= unpack(compressed,w*h)
      const start = pixels[y*w+x]*3
      return [...palette.subarray(start,start+3)]
    }
  })
  assert.equal(data[pos++],0x3b)
  assert.equal(pos,gif.length)
  return frames
}

// Mix isolated corners with a dense nonrepeating pattern to exercise
// orientation, dictionary resets, frame boundaries and the largest delay.
const dark = '0'.repeat(44*11-1)
const noise = Array.from({length:44*11},(_,i) => Number(Math.sin(i*i+1)>0)).join('')
const sample = {width:44,height:11,color:'#47fa77',brightness:100,
  frames:['1'+dark,dark+'1',noise],delays:[1,7,65535]}
const frames = decode(sample)
for (const [i,image] of frames.entries()) {
  for (let j=0; j<44*11; j++) {
    const [r,g,b] = image((j%44)*11+5,Math.floor(j/44)*11+5)
    if (sample.frames[i][j] === '1') assert.ok(g>210 && r<160 && b<175)
    else assert.ok(Math.max(r,g,b)<95) // Two adjacent glows can overlap.
  }
}
assert.ok(frames[0](10,5)[1] > frames[1](10,5)[1]) // Glow beyond LED core

const still = LED.gif(LED.plan(LED.item({text:'HALLO'}),48,12),'Rot',31)
const [red] = decode(still)
assert.equal(still.frames.length,1)
const index = still.frames[0].indexOf('1')
assert.ok(index >= 0)
const x = index%48*11+5, y = Math.floor(index/48)*11+5
const [r,g,b] = red(x,y)
assert.ok(r>110 && r<220 && g<90 && b<90)

const maximum = {...still,frames:Array(240).fill(still.frames[0]),delays:Array(240).fill(10)}
assert.deepEqual(decode(maximum)[239](x,y),[r,g,b])
assert.throws(() => LumaGIF.encode({...maximum,frames:maximum.frames.concat(still.frames),delays:maximum.delays.concat(10)}))
for (const invalid of [
  {width:48},{height:12},{brightness:true},{brightness:1.5},{brightness:0},{brightness:101},
  {color:'#12gg33'},{frames:[]},{frames:['1','1','1']},{frames:[dark+'x',noise,noise]},
  {delays:[true,7,10]},{delays:[0,7,10]},{delays:[3.5,7,10]},{delays:[1,2,65536]},{delays:[1,2]}
]) assert.throws(() => LumaGIF.encode({...sample,...invalid}))

console.log('GIF-Export geprüft (Dekodierung, LED-Farben, Timing und bis zu 240 Bilder)')
