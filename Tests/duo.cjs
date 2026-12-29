// Compare editable text with the original Text → Pixel-Editor → Remix workflow.
// The USB checks only inspect the in-memory byte stream.
const test = require('node:test')
const assert = require('node:assert/strict')
require('./load.js')
const { LED, FX, BadgeLight, Tempo } = globalThis
const when = new Date(2026, 11, 28, 14, 25, 0)
const layers = FX.groups.flatMap(([, group]) => group.map(([id]) => id))
const text = (effect, secondEffect) => LED.item({text:'HALLO', effect, secondEffect, speed:7})

test('every step increases movement speed with the other slider fixed, even at the frame limit', () => {
  for(let n=20;n<=123;n++)for(let first=1;first<=8;first++){
    let previous=0
    for(let second=1;second<=8;second++){
      const p=Tempo.duet(first,second,n,Math.max(96,n))
      const rate=Tempo.fps(p.outputSpeed)*p.cycles[1]/p.active[1]
      assert.ok(rate>previous,'base '+n+', first '+first+', second '+second)
      assert.ok(p.count<=Math.max(96,n))
      previous=rate
    }
  }
})

for (const w of [44,48]) {
  const h = w/4
  const project = (...items) => ({version:1,w,h,title:'Duo',color:'Grün',brightness:100,items})

  // Decode the first slot directly. Tiles are stored column-first, eight LEDs
  // per row, with the final four bits unused on a 44-column badge.
  function usbFrame(bytes,i) {
    return Uint8Array.from({length:w*h},(_,j) => {
      const x=j%w, y=Math.floor(j/w)
      const octet=bytes[64+(6*i+Math.floor(x/8))*h+y]
      return octet>>(7-x%8)&1
    })
  }

  test(w+' columns: text combinations round-trip and pixel clips cannot receive a second layer twice', () => {
    const m = text('wave','orbit')
    const p = project(m)
    const saved = JSON.stringify(p)
    const restored = LED.validate(JSON.parse(saved))
    assert.deepEqual(restored,p)
    const original = LED.compile(restored,when)
    assert.deepEqual(restored,p)
    assert.equal(JSON.stringify(p),saved)
    restored.items[0].text = 'LUMA'
    assert.notDeepEqual(LED.compile(restored,when).bytes,original.bytes)
    assert.deepEqual(restored.items[0].frames,[])
    const single = LED.item({text:m.text,effect:m.effect,speed:m.speed})
    for (const secondEffect of [undefined,null,42,'','frames','unknown','__proto__',['orbit']]) {
      const clean = LED.validate(project({...single,secondEffect}))
      assert.deepEqual(clean.items[0],single)
    }
    const pixels = LED.item({effect:'frames',frames:original.plans[0].frames.map(f=>f.join('')),speed:m.speed})
    const converted = LED.validate(project({...pixels,secondEffect:m.secondEffect}))
    assert.deepEqual(converted.items[0],pixels)
    assert.deepEqual(LED.compile(converted,when).bytes,original.bytes)
  })

  test(w+' columns: each first effect and each Remix layer matches the old pixel workflow', () => {
    // Cover both catalogs without computing every possible pairing.
    const seen = new Set()
    LED.specials.forEach(([first],i) => {
      const second = layers[(i*37+3)%layers.length]
      seen.add(second)
      const primary = LED.plan(LED.item({text:'HALLO',effect:first,speed:7}),w,h)
      const m = text(first,second)
      const pair = first+' + '+second
      const combined = LED.plan(LED.validate(project(m)).items[0],w,h)
      assert.equal(combined.mode,5,pair)
      assert.equal(combined.duration,primary.duration,pair)
      assert.equal(combined.frames.length,primary.frames.length,pair)
      primary.frames.forEach((frame,k) => {
        const expected = FX.frame(frame.join(''),w,h,second,k/primary.frames.length)
        assert.deepEqual(combined.frames[k],expected,pair+' frame '+k)
      })
    })
    assert.equal(seen.size,layers.length)
  })

  test(w+' columns: temporal remixes preserve order, endpoints, timing and memory accounting', () => {
    const src = LED.plan(LED.item({text:'HALLO',effect:'type',speed:7}),w,h)
    const f = src.frames
    for (const [second,expected] of Object.entries({
      back:f.slice().reverse(), pendulum:f.concat(f.slice(1,-1).reverse()),
      stretch:f.flatMap(a=>[a,a]), thin:f.filter((_,i)=>i%2===0)
    })) {
      const {plans:[p],size,issue} = LED.compile(LED.validate(project(text('type',second))),when)
      assert.equal(issue,'',second)
      assert.deepEqual(p.frames,expected,second)
      assert.equal(p.tiles,6*expected.length)
      assert.equal(size,Math.ceil((64+p.tiles*h)/64)*64)
      assert.ok(Math.abs(p.duration-src.duration*expected.length/f.length)<1e-6)
      const gif = LED.gif(p,'Grün',100)
      assert.equal(gif.delays.reduce((a,b)=>a+b),Math.round(p.duration/10))
    }
    const large = text('type','stretch')
    assert.match(LED.compile(project(large,large,large),when).issue,/Speicher/)
  })

  test(w+' columns: a separate speed only belongs to a valid, independently animated text layer', () => {
    const m=text('wave','sparks')
    const read=opts=>LED.validate(project({...m,...opts})).items[0]
    for (const secondSpeed of [1,2,3,4,5,6,8]) {
      const restored=LED.validate(JSON.parse(JSON.stringify(project({...m,secondSpeed}))))
      assert.deepEqual(restored.items[0],{...m,secondSpeed})
    }
    for (const secondSpeed of [undefined,null,true,'3',0,9,1.5,NaN,[2]]) {
      assert.deepEqual(read({secondSpeed}),m)
    }
    for (const secondEffect of [undefined,'unknown','frames','__proto__']) {
      const clean=read({secondEffect,secondSpeed:3})
      assert.equal(clean.secondEffect,undefined)
      assert.equal(clean.secondSpeed,undefined)
    }
    const pixel=read({text:'',frames:[LED.blank(w,h)],secondSpeed:3})
    assert.equal(pixel.secondSpeed,undefined)
    for (const secondEffect of ['back','pendulum','thin','stretch']) {
      const original=read({secondEffect})
      const alternate=read({secondEffect,secondSpeed:3})
      assert.equal(alternate.secondSpeed,undefined)
      assert.deepEqual(LED.compile(project(alternate),when).bytes,LED.compile(project(original),when).bytes)
    }
  })

  test(w+' columns: all speed pairs fit a single badge and keep their clocks when a wide scroll changes layers', () => {
    const wide='KONZERT '.repeat(32)
    function render(effect,speed,secondEffect,secondSpeed) {
      const m=LED.item({text:wide,effect,speed,secondEffect,secondSpeed})
      const result=LED.compile(project(m),when)
      assert.equal(result.issue,'')
      assert.ok(result.size<=8192)
      const {cycles:[a,b],active:[left,right]}=result.plans[0]
      assert.equal(Math.sign(a/left-b/right),Math.sign(speed-secondSpeed))
      return result.bytes
    }
    for (let first=1;first<=8;first++) {
      let previous
      for (let second=1;second<=8;second++) {
        const scrollFirst=render('left',first,'wave',second)
        const scrollSecond=render('wave',second,'left',first)
        assert.deepEqual(scrollFirst,scrollSecond,'left '+first+', wave '+second)
        if(previous)assert.notDeepEqual(scrollFirst,previous,'adjacent steps '+first+', '+second)
        previous=scrollFirst
      }
    }
  })

  for (const [effect,secondEffect,speed,secondSpeed] of [['left','orbit',3,7],['wave','sparks',7,4]]) {
    test(w+' columns: '+effect+' + '+secondEffect+' encode two phases in one hardware animation', () => {
      const m={...text(effect,secondEffect),speed}
      const linked=LED.compile(project(m),when)
      const equal=LED.compile(project({...m,secondSpeed:speed}),when)
      assert.deepEqual(equal.bytes,linked.bytes)
      assert.equal(equal.plans[0].duration,linked.plans[0].duration)
      assert.equal(linked.bytes[8],(speed-1)*16+5)

      const input=LED.validate(project({...m,secondSpeed}))
      const saved=JSON.stringify(input)
      const {plans:[p],size,bytes,issue}=LED.compile(input,when)
      const n=p.frames.length
      assert.equal(issue,'')
      assert.equal(size,Math.ceil((64+6*h*n)/64)*64)
      assert.ok(n>1&&size<=8192)
      assert.equal(bytes[16]*256+bytes[17],6*n)
      assert.ok(Number.isInteger(p.outputSpeed)&&p.outputSpeed>=1&&p.outputSpeed<=8)
      assert.equal(bytes[8],(p.outputSpeed-1)*16+5)
      assert.equal(p.cycles.length,2)
      assert.ok(p.cycles.every(c=>Number.isInteger(c)&&c>0))
      const [a,b]=p.cycles
      assert.equal(Math.sign(a-b),Math.sign(speed-secondSpeed))
      assert.notDeepEqual(bytes.slice(64),linked.bytes.slice(64))
      assert.ok(Math.abs(p.duration-1000*n/Tempo.fps(p.outputSpeed))<1e-6)

      // Reconstruct independent sweeps at the negotiated frame count. A single
      // clock with only the header speed changed must fail this comparison.
      const base=LED.plan(LED.item({text:m.text,effect:effect==='left'?'left':'still'}),w,h)
      const sweep=effect==='left'
        ? Array.from({length:n},(_,i)=>LED.preview({...base,duration:n},i))
        : LED.remix(Array(n).fill(base.frames[0]),w,h,'wave')
      for (let i=0;i<n;i++) {
        const expected=FX.frame(sweep[i*a%n],w,h,secondEffect,(i*b%n)/n)
        assert.deepEqual(usbFrame(bytes,i),expected,'USB frame '+i)
        assert.deepEqual(LED.preview(p,p.duration*(i+.5)/n),expected,'preview frame '+i)
      }

      try {
        Tempo.set('animation',speed,1.5)
        Tempo.set('animation',secondSpeed,1.2)
        Tempo.set('scroll',speed,1.4)
        Tempo.set('animation',p.outputSpeed,.5)
        const after=LED.compile(input,when)
        const adjusted=after.plans[0]
        assert.deepEqual(after.bytes,bytes)
        assert.deepEqual(adjusted.cycles,p.cycles)
        assert.equal(adjusted.duration,2*p.duration)
        const gif=LED.gif(adjusted,input.color,100)
        assert.equal(gif.delays.reduce((a,b)=>a+b),Math.round(adjusted.duration/10))
        assert.equal(JSON.stringify(input),saved)
      } finally { Tempo.load() }
    })
  }

  test(w+' columns: native second effects act on each frame at the matching phase', () => {
    const still = LED.plan(LED.item({text:'HALLO'}),w,h).frames[0]
    for (const [effect] of LED.effects.slice(1)) {
      const m = text('orbit',effect)
      const {plans:[p],issue} = LED.compile(LED.validate(project(m)),when)
      assert.equal(issue,'',effect)
      assert.equal(p.mode,5,effect)
      const n = p.frames.length
      assert.ok(n>1)
      const native = LED.plan(LED.item({frames:[still.join('')],effect}),w,h)
      for (let i=0;i<n;i++) {
        const first = FX.frame(still,w,h,'orbit',i/n)
        const expected = LED.preview({...native,frames:[first],duration:n},i)
        assert.deepEqual(p.frames[i],expected,effect+' frame '+i)
      }
    }
  })

  test(w+' columns: wide text scrolls through both ends within one device memory budget', () => {
    const wide = 'M'.repeat(250)+'ABCDEF'
    function render(effect,secondEffect,content=wide) {
      const m = {...text(effect,secondEffect),text:content}
      const p = LED.validate(project(m))
      const result = LED.compile(p,when)
      assert.equal(result.issue,'',effect+' + '+secondEffect)
      assert.ok(result.size<=8192)
      assert.equal(p.items[0].text,content)
      return result
    }
    const left = render('left','orbit')
    assert.equal(left.plans[0].mode,5)
    assert.notDeepEqual(render('left','orbit','ABCDEF'+wide.slice(6)).bytes,left.bytes)
    assert.notDeepEqual(render('left','orbit',wide.slice(0,-6)+'GHIJKL').bytes,left.bytes)
    assert.deepEqual(render('still','orbit').bytes,left.bytes)
    const wave=render('wave','orbit').plans[0]
    assert.notDeepEqual(wave.frames,left.plans[0].frames)
    assert.notDeepEqual(wave.frames,render('wave','sparks').plans[0].frames)
    assert.deepEqual(wave.frames,LED.remix(render('left','wave').plans[0].frames,w,h,'orbit'))
    assert.deepEqual(render('orbit','right').bytes,render('right','orbit').bytes)
    // Two scrolling directions should resolve to one native pass, not crop the text.
    assert.deepEqual(render('left','right').bytes,render('right',undefined).bytes)
    for (const second of ['stretch','pendulum']) {
      const {plans:[p]} = render('left',second)
      assert.equal(p.mode,5)
      assert.ok(p.frames.length>1&&p.frames.some(f=>f.includes(1)))
      assert.ok(p.frames.length<=Math.floor((8192-64)/(6*h)))
    }
  })

  test(w+' columns: native and custom first effects produce complete animation frames, masked only after composition', () => {
    for (const first of ['left','laser','wave']) {
      const m = text(first,'orbit')
      const raw = LED.plan(m,w,h)
      const input = {...project(m),brightness:61,raster:true}
      const {plans:[p],bytes,light,issue} = LED.compile(input,when)
      assert.equal(issue,'',first)
      assert.equal(p.mode,5)
      assert.equal(p.sw,w)
      assert.ok(p.frames.length>1)
      assert.equal(bytes[8],(m.speed-1)*16+5)
      assert.equal(bytes[16]*256+bytes[17],p.frames.length*6)
      assert.equal(bytes[5],0x10)
      const gif = LED.gif(p,input.color,light.preview)
      const frames = []
      p.frames.forEach((frame,i) => {
        const expected = BadgeLight.mask(raw.frames[i],w,61/75)
        assert.deepEqual(frame,expected)
        assert.deepEqual(LED.preview(p,p.duration*(i+.5)/p.frames.length),expected)
        assert.deepEqual(usbFrame(bytes,i),expected)
        const bits=expected.join('')
        if (bits!==frames.at(-1)) frames.push(bits)
      })
      assert.ok(frames.length>1)
      assert.deepEqual(gif.frames,frames)
      assert.equal(gif.delays.reduce((a,b)=>a+b),Math.round(p.duration/10))
      const decorated = LED.compile(project({...m,blink:true,border:true}),when)
      assert.equal(decorated.bytes[6],1)
      assert.equal(decorated.bytes[7],1)
      assert.deepEqual(decorated.plans[0].frames,raw.frames)
    }
  })
}
