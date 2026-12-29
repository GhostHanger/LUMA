// Run with node --test Tests/gallery.cjs. Tests the source pixels, without the USB engine.
const test = require('node:test')
const assert = require('node:assert/strict')
require('./load.js')
const { makeArt, ledText } = globalThis

test('40C3 example opens in the editor and fits the 44 × 11 badge', () => {
  const project = LED.validate(require('../Web/40C3.luma.json'))
  assert.equal(project.w, 44)
  assert.equal(project.items.length, 5)
  assert.equal(project.items[0].text, '40C3 ♥')
  const playlist = LED.compile(project)
  assert.equal(playlist.issue, '')
  assert.ok(playlist.size <= 8192)
})

const galleries = [44, 48].map(w => makeArt(w, w / 4))
test('Both matrix sizes expose the same searchable presets with stable, unique identifiers', () => {
  const keys = gallery => gallery.map(({ id, name, category, topics }) => [id, name, category, topics])
  assert.deepEqual(keys(galleries[0]), keys(galleries[1]))
  const ids = new Set(), labels = new Set()
  for (const [id, name, category] of keys(galleries[0])) {
    assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.ok(name.trim() && category.trim(), id)
    assert.ok(!ids.has(id), 'Duplicate ID ' + id)
    assert.ok(!labels.has(name), 'Duplicate name ' + name)
    ids.add(id)
    labels.add(name)
  }
  assert.ok(ids.has('rakete'), 'Keep the original rocket template')
  assert.equal(ids.size, 1000)
  for(const [category,count] of Object.entries({Gaming:32,Hexen:16,Silvester:16,Fantasy:16,Party:16,Militär:16,Katzen:16,Dinosaurier:16,Fliegerei:16,Werkstatt:16})){
    assert.equal(galleries[0].filter(a=>a.category===category && a.frames.length>1).length,count,category)
  }
})

test('all templates have a concrete subject, including icons, classics and studio loops', () => {
  const collections = new Set(['Motive', 'Studio', 'Klassiker'])
  for (const gallery of galleries) {
    const topics = new Set()
    for (const {id,category,topics:labels} of gallery) {
      assert.ok(labels.includes(category), id+' lost original collection')
      assert.ok(!collections.has(labels[0]), id+' lacks a subject')
      assert.equal(labels.length,new Set(labels).size,id+' duplicate category')
      for (const label of labels) {
        assert.ok(label && label.trim()===label && !['Alle','Favoriten','Neu'].includes(label),id)
        topics.add(label)
      }
    }
    assert.equal(topics.size,55)
    for (const [id,label] of Object.entries({
      'rakete':'Weltraum','cat-silhouette':'Katzen','dino-track':'Dinosaurier','paper-plane':'Fliegerei',
      'pad':'Gaming','wrench':'Werkstatt','feuerwerk':'Feuerwerk','tunnel':'Abstrakt','peace':'Symbole','takt':'Technik'
    })) assert.ok(gallery.find(a=>a.id===id).topics.includes(label),id)
  }
})

function difference(a, b) {
  let n = 0
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++
  return n
}

// Locate a complete caption without coupling the test to a specific frame index or location.
function hasCaption(art, w, text, bold) {
  const { pixels, width, missing } = ledText({ text, bold, font: 'classic', spacing: 1 }, w / 4)
  assert.ok(!missing && width <= w, text)
  const rows = []
  for (let i = 0; i < pixels.length; i += width) rows.push(pixels.slice(i, i + width).join(''))
  while (rows.length && !rows[0].includes('1')) rows.shift()
  while (rows.length && !rows.at(-1).includes('1')) rows.pop()
  assert.ok(rows.length, text)
  return art.frames.some(frame => {
    for (let y = 0; y + rows.length <= w / 4; y++) {
      for (let x = 0; x + width <= w; x++) {
        if (rows.every((r, i) => frame.startsWith(r, (y + i) * w + x))) return true
      }
    }
    return false
  })
}

for (const [index, w] of [44, 48].entries()) {
  const h = w / 4, gallery = galleries[index]
  test(`${w}×${h}: repeatable generation, independent copies, no duplicate motifs`, () => {
    const next = makeArt(w, h)
    assert.deepEqual(next, gallery)
    const scenes = new Set()
    gallery.forEach(({ id, frames }, i) => {
      assert.notEqual(frames, next[i].frames, id)
      const content = frames.join('')
      assert.ok(!scenes.has(content), 'Identical scene ' + id)
      scenes.add(content)
    })
  })

  test(`${w}×${h}: each frame is a visible monochrome image and fits on the badge`, () => {
    for (const { id, speed, frames } of gallery) {
      assert.ok(Number.isInteger(speed) && speed >= 1 && speed <= 8, id)
      // Each frame has six eight-column tiles, including padding on the 44-column badge.
      assert.ok(frames.length > 0 && 64 + frames.length * 6 * h <= 8192, id)
      frames.forEach((frame, i) => {
        const label = id + ' frame ' + i
        assert.equal(frame.length, w * h, label)
        assert.match(frame, /^[01]+$/, label)
        assert.ok(frame.includes('1') && frame.includes('0'), label)
      })
    }
  })

  test(`${w}×${h}: all 1000 templates move and loop without a full-screen flash`, () => {
    assert.equal(gallery.length, 1000)
    assert.equal(gallery.filter(a => a.category === 'Motive').length, 24)
    for (const { id, category, frames, speed } of gallery) {
      // Repeating a still, even with an occasional blink, is not a full animation.
      const distinct = new Set(frames).size
      if (category === 'Motive') assert.equal(frames.length, 24, id)
      assert.ok(distinct >= 8, id + ' has only ' + distinct + ' distinct images')
      // Check the seam relative to the motion in this particular design.
      // A subtle clock and a full-panel swirl have different natural strides.
      const steps = frames.map((f,i) => difference(f, frames[(i+1)%frames.length]))
      const largestStep = Math.max(...steps.slice(0,-1))
      assert.ok(steps.at(-1) <= Math.max(12, largestStep * 1.6), id + ' jumps at loop boundary')
      // Count a pause across the last/first frame as one continuous hold.
      let held = 1
      for (const step of [...steps,...steps]) {
        held = step ? 1 : held+1
        assert.ok(held / Tempo.fps(speed) <= .6, id + ' freezes during the loop')
      }
    }
  })

  test(`${w}×${h}: 40C3 collection includes animated scenes and readable captions`, () => {
    const con = gallery.filter(a => a.category === '40C3')
    assert.ok(con.length >= 12)
    for (const a of con) assert.ok(a.frames.length > 1, a.id)
    assert.ok(hasCaption(con.find(a => a.id === 'c3-terminal'), w, '40C3', false))
    assert.ok(hasCaption(con.find(a => a.id === 'c3-zeit'), w, '23:42', true))
  })
}
