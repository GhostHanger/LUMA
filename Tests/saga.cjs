const test = require('node:test')
const assert = require('node:assert/strict')
require('./load.js')

// Read each five-row title back from the animation, including a one-column
// margin so a moving heart or sparkle cannot silently obscure a letter.
function checkCaption(frame,w,x,y,text){
  const {pixels,width}=ledText({text,font:'tiny',spacing:1},w/4)
  for(let i=0;i<5;i++){
    const start=(y+i)*w+x
    const row=pixels.slice((3+i)*width,(4+i)*width).join('')
    assert.equal(frame.slice(start-1,start+width+1),'0'+row+'0',text+' row '+i)
  }
}

for(const w of [44,48])test('Die Seeschlange on '+w+' columns fits a full loop and holds its title',()=>{
  const h=w/4, [category,title,source]=badgePlaylists.story
  assert.equal(category,'Fantasy')
  assert.equal(title,'Die Seeschlange')
  const scenes=source(w,h)
  const project={version:1,w,h,title,color:'Grün',brightness:100,items:scenes.map(LED.fromArt)}
  assert.deepEqual(LED.validate(JSON.parse(JSON.stringify(project))),project)
  const {plans,issue,bytes}=LED.compile(project)
  assert.equal(issue,'')
  assert.equal(bytes.length,w===44?7488:8128)
  assert.equal(plans.length,4)
  assert.equal(plans[3].m.name,'Sieg auf See')
  assert.equal(plans.reduce((n,p)=>p.frames.length+n,0),112)
  let offset=64
  plans.forEach(({frames,mode},i)=>{
    assert.equal(mode,5)
    assert.equal(bytes[16+2*i]*256+bytes[17+2*i],6*frames.length)
    for(const frame of frames){
      assert.ok(frame.includes(1))
      for(let x=0;x<w;x++)for(let y=0;y<h;y++){
        const byte=bytes[offset+Math.floor(x/8)*h+y]
        assert.equal((byte>>(7-x%8))&1,frame[y*w+x])
      }
      offset+=6*h
    }
  })
  const frames=scenes[3].frames,dx=(w-44)/2
  assert.equal(frames.length,19)
  assert.equal(plans[3].duration,4750)
  frames.forEach((frame,i)=>{
    checkCaption(frame,w,dx+20,0,'SIEG')
    if(i>=8)checkCaption(frame,w,dx+14,h-5,'AUF SEE')
  })
})

for(const w of [44,48])test('Katzenkuss on '+w+' columns reveals a dedication between two hearts',()=>{
  const h=w/4, dx=(w-44)/2
  const [,title,source]=badgePlaylists.sets.find(([, ,make])=>make===catKissStory)
  const items=source(w,h).map(LED.fromArt)
  const saved={version:1,w,h,title,color:'Grün',brightness:100,items}
  const {plans,issue}=LED.compile(LED.validate(JSON.parse(JSON.stringify(saved))))
  assert.equal(issue,'')
  assert.equal(plans[3].duration,5000)
  assert.equal(plans[3].m.name,'Ich mag dich')
  const cats=new Set()
  for(const [i,frame] of items[3].frames.entries()){
    checkCaption(frame,w,dx+14,0,'ICH MAG')
    if(i>=10){
      checkCaption(frame,w,dx+20,h-5,'DICH')
      for(const side of [-1,1]){
        const center=(h-2)*w+dx+27+side*13
        assert.equal(frame.slice(center-1,center+2),'111')
      }
    }
    let cat=''
    for(let y=0;y<h;y++){
      const row=y*w+dx
      cat+=frame.slice(row,row+10)
    }
    assert.ok(cat.includes('1'))
    cats.add(cat)
  }
  assert.ok(cats.size>1)
})

for(const w of [44,48])test('Katzenkuss on '+w+' columns separates the eyes, lips and raised paw',()=>{
  const h=w/4, top=h-11
  for(const [shot,clip] of catKissStory(w,h).slice(0,2).entries()){
    for(const [i,frame] of clip.frames.entries()){
      const row=y=>frame.slice((y+top)*w,(y+top+1)*w)
      // The unbroken forehead identifies the moving face independently
      // of the paw, the whiskers and the flying heart.
      const x=row(2).indexOf('111111111')+4
      assert.ok(x>=10,clip.name+' '+i)
      const closed=shot===1&&i>=7&&i<=12
      const gaze=shot===1&&i>=3?1:0
      const middle=x+gaze, gap=closed?5:6
      assert.equal(row(gap).slice(x-4,x+5),'000000000',clip.name+' '+i)
      for(const d of [-3,3])assert.ok(row(4).slice(middle+d-1,middle+d+2).includes('1'))
      const lips=closed?['010','001','010']:shot===1&&i>=3&&i<14?['110','011']:['10101','01010']
      const left=lips[0].length===3?x:middle-2
      lips.forEach((s,j)=>assert.equal(row(gap+1+j).slice(left,left+s.length),s,clip.name+' '+i))
    }
  }
})
