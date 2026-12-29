// The built-in cat must work without a browser, system fonts or USB hardware.
const test = require('node:test')
const assert = require('node:assert/strict')
require('./load.js')
const { LED, ledText } = globalThis
const cat = 'ᓚᘏᗢ' // U+14DA, U+160F, U+15E2
const project = (w, item) => ({ version: 1, title: cat, w, h: w / 4, items: [item] })

// Each 8-column tile stores one byte per row, leftmost LED first.
function decodeStill(bytes, w, h) {
  assert.equal(bytes[8] & 15, 4)
  assert.equal(bytes[16] * 256 + bytes[17], Math.ceil(w / 8))
  const frame = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const row = bytes[64 + Math.floor(x / 8) * h + y]
    frame[y * w + x] = (row >> (7 - x % 8)) & 1
  }
  return frame
}

for (const w of [44, 48]) for (const font of ['classic', 'tiny', 'tall', 'slant']) {
  const h = w / 4
  test(`${w}×${h} ${font}: ᓚᘏᗢ is centered and matches the GIF and USB pixels`, () => {
    const render = text => ledText(LED.item({ text, font }), h)
    const patterns = new Set([render('?').pixels.join('')])
    let lit = 0
    for (const ch of cat) {
      const { pixels, missing } = render(ch)
      assert.equal(missing, false, ch)
      assert.ok(pixels.includes(1), ch)
      patterns.add(pixels.join(''))
      lit += pixels.filter(Boolean).length
    }
    assert.equal(patterns.size, 4)

    const source = LED.validate(project(w, LED.item({ text: cat, font })))
    assert.equal(source.items[0].text, cat)
    const { plans: [plan], issue, bytes, light } = LED.compile(source)
    assert.equal(issue, '')
    assert.equal(plan.missing, false)
    assert.equal(plan.mode, 4)
    const preview = LED.preview(plan, 0)
    assert.equal(preview.filter(Boolean).length, lit)
    const { width, pixels } = render(cat)
    const centered = new Uint8Array(w * h)
    for (let y = 0; y < h; y++) {
      centered.set(pixels.subarray(y * width, (y + 1) * width), y * w + Math.floor((w - width) / 2))
    }
    assert.deepEqual(preview, centered)
    assert.deepEqual(decodeStill(bytes, w, h), preview)
    assert.deepEqual(LED.gif(plan, source.color, light.preview).frames, [preview.join('')])
  })
}

test('Import keeps whole graphemes at the UTF-16 limits for text, name and title', () => {
  for (const cluster of ['💚', '👩🏽‍💻', 'e\u0301']) {
    for (const over of [0, 1]) {
      const prefix = limit => 'a'.repeat(limit - cluster.length + over)
      const input = limit => prefix(limit) + cluster + '!'
      const expected = limit => prefix(limit) + (over ? '' : cluster)
      const source = project(44, LED.item({ text: input(256), name: input(60) }))
      const restored = LED.validate({ ...source, title: input(60) })
      assert.equal(restored.items[0].text, expected(256))
      assert.equal(restored.items[0].name, expected(60))
      assert.equal(restored.title, expected(60))
    }
  }
})

test('Without canvas one unknown emoji cluster gets one question mark between heart aliases', () => {
  const render = text => ledText(LED.item({ text }), 11)
  assert.deepEqual(render('💚❤️🤍'), render('♥♥♡'))
  assert.deepEqual(render('💚👩🏽‍💻🤍'), { ...render('♥?♡'), missing: true })
})
