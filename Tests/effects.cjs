const test = require('node:test')
const assert = require('node:assert/strict')
require('./load.js')

const {item,plan,preview,compile} = LED
const lit = frame => frame.reduce((n,v)=>n+v,0)
for (const w of [44,48]) {
  const h=w/4
  const frames=(text,effect,font='classic')=>plan(item({text,effect,font}),w,h).frames

  test(w+' columns: scanning and pulsing narrow glyphs keep the ink on screen',()=>{
    for(const text of ['I','!','♥'])for(const font of ['classic','tall','slant','tiny']){
      for(const effect of ['scan','pulse']){
        const seq=frames(text,effect,font)
        const label=[effect,font,text].join(' ')
        assert.ok(seq.some(f=>f.some((v,i)=>v!==seq[0][i])),label+' never moves')
        for(const f of seq)assert.ok(f.subarray(w,-w).includes(1),label+' lost all strokes')
      }
    }
  })

  test(w+' columns: a direction over a still uses native scroll speed and payload',()=>{
    const now=new Date(2026,0,1)
    const send=m=>compile({w,h,items:[item(m)],brightness:100},now)
    for(const direction of ['left','right'])for(const text of ['I','LUMA','CCC HACKCENTER']){
      const native=send({text,effect:direction,speed:7})
      const pair=send({text,effect:'still',secondEffect:direction,speed:3,secondSpeed:7})
      assert.deepEqual(pair.bytes,native.bytes)
      const [a]=native.plans,[b]=pair.plans
      assert.equal(a.duration,b.duration)
      for(let ms=0;ms<a.duration;ms+=37)assert.deepEqual(preview(a,ms),preview(b,ms))
    }
  })

  test(w+' columns: themed effects keep more than one pixel on typical short captions',()=>{
    for(const [,pack] of PlusFX.packs)for(const [id] of pack.effects){
      for(const name of ['I','M','LUMA']){
        const seq=frames(name,id)
        assert.ok(seq.every(f=>lit(f)>1),id+' on '+name+' fell back to a dot or a blank')
      }
    }
  })

  test(w+' columns: pure transforms of empty frames do not invent pixels',()=>{
    const empty=new Uint8Array(w*h)
    for(const id of ['geo-spin','geo-zoom','geo-dither','arc-blocks','ink-drop']){
      for(let k=0;k<24;k++)assert.equal(lit(FX.frame(empty,w,h,id,k/24)),0,id)
    }
  })

  test(w+' columns: falling text and blocks settle in place and preserve full strokes',()=>{
    const original=frames('LUMA','still')[0]
    for(const effect of ['ink-drop','arc-blocks','fall','rain','zip','mosaic','geo-dither']){
      const seq=frames('LUMA',effect)
      assert.ok(seq.every(f=>lit(f)>0),effect+' disappears')
      const settled=seq.filter(f=>f.every((v,i)=>v===original[i]))
      assert.ok(settled.length>=4,effect+' leaves too little time to read')
    }
    const first=frames('LUMA','ink-drop')[0]
    assert.ok(!first.some((v,i)=>v&&i%w>=w/2),'later letters arrived before the first one')
  })

  test(w+' columns: zoom returns to its starting scale without a jump',()=>{
    const seq=frames('LUMA','geo-zoom')
    for(let i=1;i<seq.length/2;i++)assert.deepEqual(seq[i],seq[seq.length-i])
    assert.ok(lit(seq[0])<lit(seq[12]))
  })
}
