// Run with node --test Tests/engine.cjs. No browser or USB access.
const test = require('node:test')
const assert = require('node:assert/strict')
require('./load.js')
const { LED, ledText, makeArt } = globalThis
const { item, plan, preview, validate, compile } = LED
const date = new Date(2026, 11, 27, 16, 5, 59)
const project = (items, w = 44, brightness = 100) =>
  ({ version: 1, title: 'Test', color: 'Grün', items, w, h: w / 4, brightness })

function dots(w, ...points) {
  const bits = Array(w * w / 4).fill(0)
  for (const [x, y] of points) bits[y * w + x] = 1
  return bits.join('')
}
test('All 192 effects have documented keys, tips, icons and distinct labels', () => {
  const all=[...LED.effects,...LED.specials]
  const guide=require('node:fs').readFileSync(require.resolve('../Web/Luma-LLM.txt'),'utf8')
  const words=new Set(guide.match(/[a-zA-Z0-9-]+/g))
  assert.equal(all.length,192)
  for(const column of [0,1]) assert.equal(new Set(all.map(row=>row[column])).size,all.length)
  for(const [id,,icon] of all){
    assert.ok(words.has(id),id+' missing from Luma-LLM.txt')
    assert.ok(EffectTips[id]?.trim(),id+' has no tooltip')
    assert.doesNotMatch(ico(icon),/undefined/,id)
  }
  const names=['Bewegung','Übergänge',...FX.groups.map(([name])=>name)]
  const rows=guide.split('• Spezialeffekte')[1].split(/\r?\n\r?\n/)[0].split(/\r?\n/).slice(1)
  assert.deepEqual(rows.map(row=>row.trim().split(/\s+/)),names.map((name,i)=>
    [name,...LED.specials.slice(i*8,(i+1)*8).map(([id])=>id)]))
  for(const [,group] of FX.groups) assert.equal(group.length,8)
  assert.equal(PlusFX.packs.length,10)
  assert.deepEqual(FX.groups.slice(-10),PlusFX.packs.map(([name,pack])=>[name,pack.effects]))
})

for(const w of [44,48])test(w+' columns: themed effects on a name, still and animation match the pixel renderer',()=>{
  const h=w/4, gallery=makeArt(w,h)
  const src=plan(item({text:'HALLO'}),w,h).frames[0]
  const gif=gallery.find(a=>a.id==='hexe-flug').frames
  const original=src.join('')
  const sequences=new Set()
  for(const [,group] of FX.groups.slice(1))for(const [id] of group){
    const text=plan(item({text:'HALLO',effect:id}),w,h)
    const still=plan(item({frames:[original],effect:id}),w,h)
    assert.equal(text.frames.length,24,id)
    assert.deepEqual(text.frames,still.frames,id)
    const sequence=text.frames.map(f=>f.join(''))
    assert.ok(new Set(sequence).size>1,id)
    assert.ok(!sequences.has(sequence.join('')),id)
    sequences.add(sequence.join(''))
    gif.forEach((s,i)=>{
      const mixed=FX.frame(s,w,h,id,i/gif.length)
      assert.equal(mixed.length,w*h,id)
      assert.deepEqual(mixed,FX.frame(Uint8Array.from(s,Number),w,h,id,i/gif.length),id)
      assert.equal(sequence[i],FX.frame(src,w,h,id,i/24).join(''),id)
      assert.match(sequence[i],/^[01]+$/,id)
      assert.ok(sequence[i].includes('1')&&sequence[i].includes('0'),id)
    })
    assert.equal(src.join(''),original,id)
  }
})

// Independent decoder: read a whole display row by taking one byte from each tile.
function decodeFrame(bytes, w, index) {
  const h = w / 4
  let pixels = ''
  for (let y = 0; y < h; y++) {
    let row = ''
    for (let i = 64 + index * 6 * h + y; row.length < 48; i += h)
      row += bytes[i].toString(2).padStart(8, '0')
    assert.equal(row.slice(w), '0'.repeat(48 - w))
    pixels += row.slice(0, w)
  }
  return pixels
}

test('USB vector: two frames across report boundaries, followed immediately by a scrolling A', () => {
  const first = dots(44, [0, 0], [7, 0], [8, 1], [31, 9], [40, 10], [43, 10])
  const second = dots(44, [2, 0], [15, 10], [43, 0])
  const p = project([
    item({ frames: [first, second], effect: 'frames', speed: 8, blink: true }),
    item({ text: 'A', effect: 'left', speed: 4, border: true })
  ], 44, 25)
  const expected = new Uint8Array(256)
  expected.set([0x77, 0x61, 0x6e, 0x67, 0, 0x40, 1, 2, 0x75, 0x30])
  expected.set([0, 12, 0, 1], 16)
  expected.set([26, 12, 27, 16, 5, 59], 38)
  expected[64] = 0x81
  expected[76] = 0x80
  expected[106] = 0x01
  expected[129] = 0x90
  expected[130] = 0x20
  expected[151] = 0x01
  expected[185] = 0x10
  expected.set([0, 0, 0x70, 0x88, 0x88, 0xf8, 0x88, 0x88, 0x88, 0, 0], 196)
  assert.deepEqual(compile(p, date).bytes, expected)
})

test('USB vector: eight slots, independent masks, speeds, native modes and global brightness', () => {
  const items = ['left', 'right', 'up', 'down', 'still', 'snow', 'curtain', 'laser']
    .map((effect, i) => item({ text: 'A', effect, speed: i + 1,
      blink: [0, 2, 7].includes(i), border: [1, 4, 7].includes(i) }))
  for (const [brightness, code] of [[100, 0], [75, 16], [50, 32], [25, 64]]) {
    const { bytes, size, issue } = compile(validate(project(items, 44, brightness)), date)
    assert.equal(issue, '')
    assert.equal(size, 512)
    assert.deepEqual([...bytes.slice(5, 16)], [code, 0x85, 0x92, 0, 0x11, 0x22, 0x33, 0x44, 0x56, 0x67, 0x78])
    assert.deepEqual([...bytes.slice(16, 32)], [0, 1, 0, 1, 0, 6, 0, 6, 0, 6, 0, 6, 0, 6, 0, 6])
  }
})

for (const w of [44, 48]) {
  const h = w / 4
  test(w + ' columns: full memory, big-endian tile length and overflow across slots', () => {
    const count = w === 44 ? 123 : 112
    const frames = Array(count).fill(dots(w, [w - 1, h - 1]))
    const items = [item({ frames, effect: 'frames' })]
    if (w === 48) items.push(item({ text: 'AAAAAA', effect: 'left' }))
    const { bytes, size, issue } = compile(validate(project(items, w)), date)
    assert.equal(issue, '')
    assert.equal(size, 8192)
    assert.equal(bytes.length, size)
    assert.deepEqual([...bytes.slice(16, 18)], w === 44 ? [2, 226] : [2, 160])
    assert.equal(bytes[64 + count * 6 * h - 1], w === 44 ? 0x10 : 1)
    const overflow = compile(project([...items, item({ text: 'A' })], w), date)
    assert.ok(overflow.size > 8192)
    assert.match(overflow.issue, /Speicher/)
  })

  test(w + ' columns: every built-in loop and rendered effect plays the transmitted images', () => {
    const art = makeArt(w, h)
    assert.ok(art.some(a => a.id === 'herz'))
    assert.equal(new Set(art.map(a => a.id)).size, art.length)
    const rendered = LED.specials.map(([effect]) => item({ text: 'Hallo!', effect, speed: 8 }))
    assert.equal(rendered.length, 184)
    for (const m of [...art.map(LED.fromArt), ...rendered]) {
      const { bytes, plans: [p], issue } = compile(validate(project([m], w)), date)
      const label = m.name || m.effect
      assert.equal(issue, '', label)
      assert.equal(bytes[8] & 15, 5, label)
      assert.equal((bytes[8] >> 4) + 1, m.speed, label)
      const count = (bytes[16] * 256 + bytes[17]) / 6
      assert.equal(count, p.frames.length, label)
      if (m.frames.length) assert.equal(count, m.frames.length, label)
      const unique = new Set()
      for (let i = 0; i < count; i++) {
        const pixels = decodeFrame(bytes, w, i)
        if (m.frames.length) assert.equal(pixels, m.frames[i], label)
        assert.equal(preview(p, p.duration * (i + 0.5) / count).join(''), pixels, label)
        unique.add(pixels)
      }
      assert.ok(unique.size >= (m.frames.length ? 8 : 2), label + ' has too few distinct USB frames')
      assert.deepEqual(preview(p, p.duration), preview(p, 0), label)
    }
  })
}

test('Preview color stays local and frame timing follows all eight speed settings', () => {
  const frames = [dots(44, [0, 0]), dots(44, [43, 10])]
  const rates = [2.4, 2.6, 4, 4.8, 5.6, 9, 15, 30]
  for (const [i, fps] of rates.entries()) {
    const p = validate(project([item({ frames, speed: i + 1 })]))
    const { bytes, plans: [animation] } = compile(p, date)
    assert.deepEqual(compile({ ...p, color: 'Pink' }, date).bytes, bytes)
    assert.equal(bytes[8], i * 16 + 5)
    assert.equal(animation.duration, 2000 / fps)
    assert.equal(preview(animation, 500 / fps).join(''), frames[0])
    assert.equal(preview(animation, 1500 / fps).join(''), frames[1])
  }
})

test('Native preview moves in the selected direction and each entrance reveals the entire image', () => {
  const frames = [dots(44, [21, 5])]
  for (const effect of ['left', 'right', 'up', 'down']) {
    const p = plan(item({ effect, frames }), 44, 11)
    const at = t => preview(p, t * p.duration).indexOf(1)
    assert.equal(at(0), -1)
    const times = p.mode < 2 ? [0.4, 0.6] : [0.25, 0.75]
    const [a, b] = times.map(at)
    assert.ok(a >= 0 && b >= 0)
    assert.equal(Math.sign(b - a), ['left', 'up'].includes(effect) ? -1 : 1)
  }
  for (const effect of ['snow', 'curtain', 'laser', 'still']) {
    const p = plan(item({ effect, text: 'FÜNF' }), 44, 11)
    assert.deepEqual(preview(p, p.duration * 0.8), p.frames[0])
    if (effect !== 'still') assert.notDeepEqual(preview(p, 0), p.frames[0])
  }
})

test('Blink and marquee overlays leave the original pixels untouched', () => {
  const frames = [dots(44, [22, 5])]
  const p = plan(item({ frames, blink: true, border: true }), 44, 11)
  assert.equal(preview(p, 0)[5 * 44 + 22], 1)
  assert.equal(preview(p, 420)[5 * 44 + 22], 0)
  assert.notDeepEqual(preview(p, 0), preview(p, 105))
  assert.equal(p.frames[0].join(''), frames[0])
})

test('German text, combining marks, emoji aliases and unknown characters in every font', () => {
  for (const font of ['classic', 'tiny', 'tall', 'slant']) {
    const render = text => ledText(item({ text, font }), 11)
    assert.equal(render('ÄÖÜ äöü ß ẞ € ★ →').missing, false)
    assert.deepEqual(render('Grüße'), render('Gru\u0308ße'))
    assert.notDeepEqual(render('Ä'), render('A'))
    assert.deepEqual(render('❤️'), render('♥'))
    assert.equal(render('🦖').missing, true)
    assert.equal(render('ç').missing, true)
  }
  const wide = plan(item({ text: 'Eine sehr lange Nachricht', effect: 'wave' }), 44, 11)
  assert.equal(wide.fallback, true)
  assert.equal(wide.mode, 0)
  assert.ok(wide.sw > 44)
  assert.equal(wide.tiles, Math.ceil(wide.sw / 8))
})

test('Switching from 44 to 48 columns and back preserves every edge', () => {
  const frame = dots(44, [0, 0], [43, 0], [17, 7], [0, 10], [43, 10])
  const larger = LED.resize(frame, 44, 48)
  assert.equal(larger.length, 48 * 12)
  assert.equal(LED.resize(larger, 48, 44), frame)
})

test('Project import rejects malformed layouts, slots and frames, normalizes options and flags empty slots', () => {
  const valid = LED.project()
  assert.deepEqual(validate(JSON.parse(JSON.stringify(valid))), valid)
  assert.equal(compile(valid, date).issue, '')
  const blank = LED.blank(44, 11)
  for (const invalid of [null, {}, { ...valid, version: 2 }, { ...valid, w: 40 }, { ...valid, h: 12 },
    project([]), project(Array(9).fill(item())), project([null]), project([item({ text: 17 })]),
    project([item({ frames: ['1'] })]), project([item({ frames: [blank.slice(1) + 'x'] })]),
    project([item({ frames: Array(124).fill(blank) })])]) {
    assert.throws(() => validate(invalid), /Projekt/)
  }
  const options = item({ font: 'unknown', speed: -1, effect: 'constructor', text: 'A'.repeat(300) })
  const fixed = validate({ ...project([options], 44, 101), color: '__proto__' })
  assert.equal(fixed.brightness, 100)
  assert.equal(fixed.color, 'Grün')
  assert.equal(fixed.items[0].effect, 'still')
  assert.equal(fixed.items[0].font, 'classic')
  assert.equal(fixed.items[0].speed, 5)
  assert.equal(fixed.items[0].text.length, 256)
  for (const m of [item({ text: '   ' }), item({ frames: [blank] })])
    assert.match(compile(project([item({ text: 'OK' }), m]), date).issue, /2.*leer/)
})

for (const w of [44,48]) test(w+' columns: validate the rendered effect even when its source is blank', () => {
  const h=w/4,blank=LED.blank(w,h)
  const render=opts=>compile(validate(project([item(opts)],w)),date)
  const jet={effect:'tech-jet',speed:6}
  const result=render({...jet,frames:[blank]})
  const plan=result.plans[0]
  assert.equal(result.issue,'')
  assert.equal(plan.mode,5)
  assert.equal(plan.frames.length,24)
  assert.ok(!plan.frames[0].includes(1))
  assert.ok(plan.frames.slice(1).some(f=>f.includes(1)))
  assert.ok(result.bytes.slice(64+6*h).some(Boolean))
  assert.deepEqual(render(jet).bytes,result.bytes)
  assert.deepEqual(render({...jet,text:' '.repeat(64)}).bytes,result.bytes)
  assert.equal(render({secondEffect:'tech-jet'}).issue,'')
  assert.equal(render({border:true}).issue,'')
  assert.equal(render({effect:'laser'}).issue,'')
  for(const opts of [{effect:'wave'}, {effect:'left',blink:true}, {effect:'still',frames:[blank]},
      {effect:'wave',secondEffect:'jump'}, {frames:[blank,blank]}])
    assert.match(render(opts).issue,/leer/)
})

test('Calibration changes preview time only and survives a preferences round trip', () => {
  const snapshot = project([LED.fromArt(makeArt(44,11).find(a=>a.id==='rakete')),
    item({text:'HALLO',effect:'left',speed:8})])
  const start = compile(snapshot,date)
  try {
    assert.equal(start.plans[0].duration,22000/30)
    Tempo.set('animation',8,0.5)
    assert.equal(Tempo.fps(8),15)
    assert.equal(Tempo.fps(7),15)
    const saved=JSON.stringify(Tempo.factors)
    Tempo.load()
    assert.equal(Tempo.fps(8),30)
    Tempo.load(JSON.parse(saved))
    const after=compile(snapshot,date)
    assert.equal(after.plans[0].duration,start.plans[0].duration*2)
    assert.equal(after.plans[1].duration,start.plans[1].duration)
    assert.deepEqual(after.bytes,start.bytes)
    Tempo.set('scroll',8,1.35,true)
    assert.equal(plan(item({text:'Name',speed:1,effect:'right'}),44,11).factor,1.35)
    assert.equal(Tempo.fps(8),15)
    assert.throws(()=>Tempo.set('animation',8,NaN))
    assert.throws(()=>Tempo.set('animation',8,0))
    Tempo.load({animation:[NaN,-1,'abc',12000]})
    assert.equal(Tempo.fps(1),2.4)
    assert.equal(Tempo.fps(2),2.6)
  } finally { Tempo.load() }
})

test('Tap pacing averages intervals and discards double taps and skipped rounds',()=>{
  assert.equal(Tempo.measure([0]),null)
  assert.deepEqual(Tempo.measure([0,710,1400,2800,3500,3505]),{ms:700,cycles:3})
  assert.deepEqual(Tempo.measure([610,2610]),{ms:2000,cycles:1})
})

for(const w of [44,48])test(w+' columns: GIF sampling preserves clip timing and LED geometry',()=>{
  const h=w/4
  const examples=[...makeArt(w,h).map(LED.fromArt),
    item({text:'HALLO'}),item({text:'A'.repeat(256),effect:'left'}),
    item({text:'A',effect:'still',blink:true,border:true}),item({text:'AB',effect:'left'})]
  for(const m of examples){
    const p=plan(m,w,h)
    const gif=LED.gif(p,'Grün',50)
    assert.equal(gif.color,'#47fa77')
    assert.equal(gif.brightness,50)
    assert.equal(gif.width,w)
    assert.equal(gif.height,h)
    assert.ok(gif.frames.length>0&&gif.frames.length<=240)
    assert.equal(gif.delays.length,gif.frames.length)
    assert.ok(gif.delays.every(d=>Number.isInteger(d)&&d>=2&&d<=65535))
    assert.equal(gif.delays.reduce((a,b)=>a+b),Math.round(p.duration/10))
    assert.ok(gif.frames.every(f=>f.length===w*h&&/^[01]+$/.test(f)))
    if(m.frames.length){
      assert.ok(new Set(gif.frames).size>=8,m.name+' has too few distinct GIF frames')
      assert.deepEqual(gif.frames,m.frames.filter((f,i)=>i===0||f!==m.frames[i-1]),m.name)
    }
  }
})

test('Random mix respects locked positions and memory for both matrix sizes',()=>{
  let seed=5
  const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
  for(const w of [44,48]){
    const h=w/4,gallery=makeArt(w,h)
    for(const pool of [gallery,gallery.filter(a=>a.frames.length===32),gallery.filter(a=>a.frames.length>24),
      ...[...new Set(gallery.map(a=>a.category))].map(k=>gallery.filter(a=>a.category===k))]){
      let current=shuffleScenes(pool,h,[],new Set(),random)
      for(let trial=0;trial<20;trial++){
        const pinned=new Set(current.map((_,i)=>i).filter(()=>random()<.45))
        const next=shuffleScenes(pool,h,current,pinned,random)
        assert.equal(current.length,next.length)
        assert.ok(next.length>=3&&next.length<=4)
        assert.equal(new Set(next).size,next.length)
        assert.ok(next.every(a=>pool.includes(a)))
        for(const i of pinned)assert.equal(current[i],next[i])
        assert.ok(64+6*h*next.reduce((n,a)=>n+a.frames.length,0)<=8192)
        current=next
      }
    }
  }
})

test('Every effect and remix has a distinct hover description',()=>{
  const ids=[...LED.effects,...LED.specials].map(([id])=>id).concat('back','pendulum','stretch','thin')
  assert.deepEqual(Object.keys(EffectTips).sort(),ids.sort())
  assert.equal(new Set(Object.values(EffectTips)).size,ids.length)
  for(const id of ids)assert.ok(EffectTips[id].length>=20,id)
})

for(const w of [44,48])test(w+' columns: travel overlays stay aligned and the cassette clears a wide name',()=>{
  const h=w/4, x=w-2
  for (const [effect,offset] of [['trip-train',-2],['trip-road',-2],['trip-sail',-2],['trip-cable',2]]) {
    const row=offset<0?0:h-1
    for (const s of [dots(w,[x,5]),dots(w,[x,5],[x,row])]) {
      const f=FX.frame(s,w,h,effect,0)
      assert.equal(f[(5+offset)*w+x],1,effect)
      assert.equal(f[5*w+x],0,effect)
    }
  }
  const name=plan(item({text:'KONZERT'}),w,h).frames[0]
  assert.deepEqual(FX.frame(name,w,h,'retro-tape',0).slice(0,-w),name.slice(0,-w))
})
