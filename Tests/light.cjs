// Pure rendering and byte-level checks. Never open a USB device.
const test = require('node:test')
const assert = require('node:assert/strict')
require('./load.js')

const codes = new Map([[25,0x40],[50,0x20],[75,0x10],[100,0x00]])
const when = new Date(2026, 11, 27, 21, 20, 0)
const count = pixels => pixels.reduce((n, bit) => n + bit, 0)
for (const w of [44,48]) {
  const h = w/4
  const project = {version:1,w,h,color:'Grün',title:'Test',items:[LED.item({text:'HALLO'})]}
  test(w+' columns: every brightness setting round-trips and uses a documented hardware code', () => {
    const original = LED.compile({...project, brightness:100},when)
    const source = original.plans[0].frames[0]
    for (let brightness=1;brightness<=100;brightness++) {
      for (const raster of [false,true]) {
        const requested = {...project,brightness,...(raster?{raster:true}:{})}
        const p = LED.validate(JSON.parse(JSON.stringify(requested)))
        assert.deepEqual(p,requested)
        const {light,bytes,plans,size,issue} = LED.compile(p,when)
        const level = raster ? [...codes.keys()].find(v=>v>=brightness) :
          [...codes.keys()].sort((a,b)=>Math.abs(a-brightness)-Math.abs(b-brightness))[0]
        assert.equal(issue,'')
        assert.equal(size,original.size)
        assert.equal(light.level,level)
        assert.equal(bytes[5],codes.get(level))
        assert.equal(light.raster,raster&&level!==brightness)
        assert.equal(light.preview,raster?level:brightness)
        const frame = plans[0].frames[0]
        if (!raster||brightness===level) {
          assert.deepEqual(bytes.slice(6),original.bytes.slice(6))
          assert.deepEqual(frame,source)
        } else {
          assert.equal(count(frame),Math.max(1,Math.round(count(source)*brightness/level)))
          assert.ok(frame.every((on,i)=>!on||source[i]))
        }
        const gif = LED.gif(plans[0],p.color,light.preview)
        assert.deepEqual(gif.frames,[frame.join('')])
        assert.equal(gif.brightness,light.preview)
        assert.deepEqual(requested,p)
      }
    }
    for (const brightness of [0,101,-1,25.5,null,true,'55']) {
      const p=LED.validate({...project,brightness,raster:'yes'})
      assert.equal(p.brightness,100)
      assert.equal(p.raster,undefined)
    }
  })

  test(w+' columns: masked scroll, animation and text effects keep their timing and match transmitted pixels',()=>{
    const first='1'.repeat(w*h),single='1'.padStart(w*h,'0'),off='0'.repeat(w*h)
    const items=[
      LED.item({text:'LANGER LAUFTEXT',effect:'left'}),
      LED.item({frames:[first,single,off,first],effect:'frames'}),
      LED.item({text:'TEST',effect:'nature-bubbles'})
    ]
    const p={...project,items,raster:true,brightness:37}
    const snapshot=JSON.stringify(p)
    const {plans,bytes,size,issue}=LED.compile(p,when)
    assert.equal(issue,'')
    assert.deepEqual(LED.compile(p,when).bytes,bytes)
    assert.equal(LED.compile({...p,raster:false},when).size,size)
    assert.equal(JSON.stringify(p),snapshot)
    let offset=64
    for (const [j,plan] of plans.entries()) {
      const raw=LED.plan(items[j],w,h)
      assert.equal(plan.duration,raw.duration)
      assert.equal(plan.frames.length,raw.frames.length)
      for (const [k,pixels] of plan.frames.entries()) {
        const lit=count(raw.frames[k])
        assert.equal(count(pixels),lit?Math.max(1,Math.round(lit*37/50)):0)
        for(let x=0;x<plan.sw;x+=8)for(let y=0;y<h;y++) {
          const octet=pixels.slice(y*plan.sw+x,y*plan.sw+Math.min(x+8,plan.sw)).join('').padEnd(8,'0')
          assert.equal(bytes[offset++],parseInt(octet,2))
        }
      }
    }
    const anim=plans[1]
    assert.equal(anim.frames[1].join(''),single)
    assert.equal(anim.frames[2].join(''),off)
    assert.deepEqual(anim.frames[0],anim.frames[3])
    assert.deepEqual(LED.gif(anim,p.color,50).frames,anim.frames.map(f=>f.join('')))
  })
}

test('Basic mode sends the nearest unmasked step without editing fine settings',()=>{
  const base=LED.project()
  for(let brightness=1;brightness<=100;brightness++){
    const p={...base,brightness,raster:true}
    const basic=BadgeLight.output(p)
    const rounded=[...codes.keys()].sort((a,b)=>Math.abs(a-brightness)-Math.abs(b-brightness))[0]
    assert.equal(basic.brightness,rounded)
    assert.equal(basic.raster,undefined)
    assert.deepEqual(LED.compile(basic,when).bytes,LED.compile({...base,brightness:rounded},when).bytes)
    assert.equal(BadgeLight.output(p,true).brightness,brightness)
    assert.equal(p.raster,true)
  }
})
