const test = require('node:test')
const assert = require('node:assert/strict')
require('./load.js')

for (const w of [44,48]) {
  const h=w/4, cx=w/2, cy=Math.floor(h/2)
  function animate(effect,points) {
    const source=new Uint8Array(w*h)
    for (const [x,y] of points) source[y*w+x]=1
    const item=LED.item({effect,frames:[source.join('')],speed:7})
    const frames=LED.plan(item,w,h).frames
    assert.equal(frames.length,24)
    return {source,frames}
  }

  test(w+' columns: both springs form connected coils inside the edges',()=>{
    const {frames}=animate('move-spring',[[cx,cy]])
    const squeezed=frames[12]
    let previous=[0], reach=0
    for (let y=1;y<h-1;y++) {
      const row=[]
      for (let x=0;x<5;x++) {
        assert.equal(squeezed[y*w+x],squeezed[y*w+w-1-x])
        if (squeezed[y*w+x]) row.push(x)
      }
      assert.ok(row.some(x=>previous.some(p=>Math.abs(p-x)<=1)), 'gap at row '+y)
      previous=row
      reach=Math.max(reach,...row)
    }
    assert.ok(reach>=3, 'coil clipped beyond the screen')
  })

  test(w+' columns: needles and dashes travel in opposite directions on the two edges',()=>{
    const {frames}=animate('move-stitch',[[cx,cy]])
    for (const f of frames) {
      // A half turn maps the entire top seam to the bottom, including the needle.
      assert.deepEqual(f.slice(0,4*w),f.slice(-4*w).reverse())
    }
    assert.notDeepEqual(frames[0].slice(0,w),frames[1].slice(0,w))
  })

  test(w+' columns: all four quarters slide outward without crossing or stretching',()=>{
    const origins=[[cx-6,cy-2],[cx+4,cy-2],[cx-6,cy+1],[cx+4,cy+1]]
    const square=([x,y])=>[[x,y],[x+1,y],[x,y+1],[x+1,y+1]]
    const {source,frames}=animate('cine-split',origins.flatMap(square))
    assert.deepEqual(frames[12],source)
    for (const [x,y] of origins) {
      const startX=x<cx?-1:1, startY=y<cy?-1:1
      const split=frames[0]
      let intact=false
      for (let dx=1;dx<cx;dx++) for (let dy=1;dy<=3;dy++) {
        const pos=[x+startX*dx,y+startY*dy]
        if (square(pos).every(([u,v])=>u>=0&&u<w&&split[v*w+u])) intact=true
      }
      assert.ok(intact,'missing outward quarter at '+[x,y])
    }
  })

  test(w+' columns: the dotted echo crosses the source smoothly even for an isolated pixel',()=>{
    for (const x of [cx,cx+1]) {
      const {frames}=animate('neon-echo',[[x,cy]])
      const path=frames.map(f=>{
        assert.ok(f[w*cy+x], 'original pixel disappeared')
        const echo=f.findIndex((v,i)=>v&&i!==w*cy+x)
        return echo<0?0:echo%w-x
      })
      assert.ok(Math.max(...path)>4&&Math.min(...path)<-4)
      path.forEach((v,i)=>assert.ok(Math.abs(v-path.at(i-1))<=3,'echo jumps at frame '+i))
    }
  })
}
