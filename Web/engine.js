(() => {
  const effects = [
    ["still","Standbild","still"], ["left","Links","left"], ["right","Rechts","right"],
    ["up","Hoch","up"], ["down","Runter","down"], ["snow","Schnee","snow"],
    ["curtain","Vorhang","curtain"], ["laser","Laser","laser"]
  ]
  const specials = [
    ["wave","Welle","wave"],["jump","Hüpfen","jump"],["glitch","Glitch","glitch"],
    ["type","Tippen","type"],["pulse","Puls","pulse"],["rain","Pixelregen","rain"],
    ["scan","Scanner","scan"],["split","Teilen","split"],
    ...FX.rendered
  ]
  const sequence=[['back','Rückwärts','undo'],['pendulum','Pendeln','split'],['stretch','Zeitlupe','watch'],['thin','Zeitraffer','film']]
  const isSequence=id=>sequence.some(([key])=>key===id)
  const horizontal=id=>id==='left'||id==='right'
  const secondary=new Set([...effects.slice(1),...specials,...sequence].map(([id])=>id))
  const rendered=new Set(FX.rendered.map(([id])=>id))
  const modes = {left:0,right:1,up:2,down:3,still:4,frames:5,snow:6,curtain:7,laser:8}
  const colors = {Grün:"#47fa77",Rot:"#ff4746",Blau:"#45a0ff",Weiß:"#f0f7ff",Orange:"#ff9329",Gelb:"#ffdf31",Pink:"#ff5eb9",Türkis:"#3af5e3",Violett:"#b388ff"}
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n))
  const pad=(s,n)=>LumaUnicode.truncate(String(s),n)
  const num=(n,lo,hi,def)=>Number.isInteger(n)&&n>=lo&&n<=hi?n:def
  const contains=(o,k)=>typeof k==='string' && Object.hasOwn(o,k)
  function item(opts={}) {
    return {text:'',font:'classic',spacing:1,bold:false,effect:'still',speed:5,blink:false,border:false,name:'',frames:[],...opts}
  }
  function blank(w,h){return '0'.repeat(w*h)}
  function project(art=makeArt(44,11)){
    return {version:1,w:44,h:11,title:'Mein Schild',color:'Grün',brightness:100,items:[
      item({text:'HALLO'}),fromArt(art.find(x=>x.id==='herz'))
    ]}
  }
  function fromArt(a){return item({name:a.name,frames:[...a.frames],effect:'frames',speed:a.speed})}
  function validate(p) {
    const fail=()=>{throw new Error('Das ist kein gültiges Luma-Projekt.')}
    if (!p || p.version!==1 || ![44,48].includes(p.w) || p.h!==p.w/4 || !Array.isArray(p.items) || p.items.length<1 || p.items.length>8) fail()
    const {w,h}=p
    const items=p.items.map(m=>{
      if(!m || typeof m.text!=='string' || typeof m.name!=='string' || !Array.isArray(m.frames) || m.frames.length>123 ||
        m.frames.some(f=>typeof f!=='string'||f.length!==w*h||/[^01]/.test(f))) fail()
      let effect = (contains(modes,m.effect)||specials.some(e=>e[0]===m.effect))?m.effect:'still'
      if(m.frames.length>1) effect='frames'
      if(effect==='frames' && !m.frames.length) effect='still'
      const secondEffect=!m.frames.length&&secondary.has(m.secondEffect)?m.secondEffect:null
      const secondSpeed=secondEffect&&!isSequence(secondEffect)&&num(m.secondSpeed,1,8,null)
      return item({text:pad(m.text,256),name:pad(m.name,60),frames:m.frames,effect,
        ...(secondEffect?{secondEffect}:{}),...(secondSpeed?{secondSpeed}:{}),
        speed:num(m.speed,1,8,5),blink:!!m.blink,border:!!m.border,bold:!!m.bold,
        spacing:num(m.spacing,1,4,1),font:['classic','tiny','tall','slant'].includes(m.font)?m.font:'classic'})
    })
    return {version:1,w,h,items,title:pad(typeof p.title==='string'&&p.title.trim()||'Mein Schild',60),brightness:num(p.brightness,1,100,100),
      ...(p.raster===true?{raster:true}:{}),color:contains(colors,p.color)?p.color:'Grün'}
  }
  function resize(frame,from,to) {
    const rows = new Array(to*to/4).fill('0'), dx=(to-from)/2
    for(let i=0;i<rows.length;i++){
      const x=i%to-dx,y=Math.floor(i/to)-Math.trunc(dx/4)
      if(x>=0&&x<from&&y>=0&&y<from/4) rows[i]=frame[y*from+x]
    }
    return rows.join('')
  }
  function slice(src,sw,w,h,dx,dy=0) {
    const out=new Uint8Array(w*h)
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const sx=x-dx,sy=y-dy
      if(sx>=0&&sx<sw&&sy>=0&&sy<h)out[y*w+x]=src[sy*sw+sx]
    }
    return out
  }
  // The hardware can play only one mode. For a combination, render the
  // native motion into frames using the same geometry as the live preview.
  function motion(out,w,h,mode,t,sw=w){
    if(mode<2){
      const offset=Math.floor(t*(w+Math.ceil(sw/8)*8))
      out=slice(out,sw,w,h,mode===0?w-offset:offset-Math.ceil(sw/8)*8)
    }else if(mode===2||mode===3){
      const y=Math.round(h*clamp((.35-t)/.35,-1,1))
      out=slice(out,w,w,h,0,(mode===2?1:-1)*(t>.65?Math.round((.65-t)*h/.35):Math.max(y,0)))
    }else if(mode>5) {
      const shown=new Uint8Array(w*h), z=Math.min(t*1.6,1)
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=y*w+x
        if(mode===6) {
          const dy=Math.max(0,Math.round(h+(x*13)%7-z*(h+6)))
          if(y>=dy)shown[i-dy*w]=out[i]
        }else if(mode===7) shown[i]=Math.abs(x-w/2)<=z*w/2?out[i]:0
        else shown[i]=x<z*w?out[i]:x===Math.ceil(z*w)?1:0
      }
      out=shown
    }
    return out
  }
  function lengthOf(effect){
    if(contains(modes,effect)||rendered.has(effect))return 24
    return effect==='type'?26:20
  }
  function effectFrame(src,w,h,effect,i,n){
    const t=i/n
    if(contains(modes,effect))return motion(src,w,h,modes[effect],t)
    if(rendered.has(effect))return FX.frame(src,w,h,effect,t)
    const k=Math.floor(i*lengthOf(effect)/n)
    const rad=t*Math.PI*2,f=new Uint8Array(w*h)
    const cy=(h-1)/2
    let left=w,right=-1,bottom=0
    if(['scan','split','type','pulse','rain'].includes(effect)){
      for(let j=0;j<src.length;j++)if(src[j]){
        left=Math.min(left,j%w)
        right=Math.max(right,j%w)
        bottom=Math.max(bottom,Math.floor(j/w))
      }
      if(right<left)return f
    }
    const span=right-left+1,mid=(left+right)/2
    const cursor=left+Math.floor((k+1)/18*span)
    const sweep=clamp(mid-Math.max(1.5,(span-1)*.47)*Math.cos(rad),0,w-1)
    // Expand very narrow glyphs instead of collapsing their strokes to one dot.
    const beat=Math.sin(rad)**2
    if(effect==='pulse'&&span<=3){
      // Inverse mapping fills in adjacent pixels as the glyph grows.
      const zoom=1+.55*beat
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const sx=Math.round(mid+(x-mid)/zoom),sy=Math.round(cy+(y-cy)/zoom)
        f[y*w+x]=src[sy*w+sx]
      }
      return f
    }
    const scale=1-(span<7 ? .34 : .17)*beat
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(!src[y*w+x]) continue
      let a=x,b=y
      const part=x<mid?-1:1
      switch(effect) {
        case 'wave': b+=Math.round(1.7*Math.sin(rad-x/4));break
        case 'jump': b-=Math.round(2*Math.max(0,Math.sin(rad-Math.floor(x/6)*.5)));break
        case 'glitch': if([2,3,7,9,16].includes(k)) a+=Math.round(5*Math.sin(y*12+k*4));break
        case 'type': if(x>=cursor)continue;break
        case 'pulse':
          a=Math.round(mid+(x-mid)*scale)
          b=Math.round(cy+(y-cy)*scale)
          break
        case 'rain': {
          const delay=(x*5)%6
          b-=Math.max(0,Math.round(Math.max(0,bottom-2)*(1-Math.max(0,k-delay)/10)))
          break
        }
        case 'scan': if(Math.abs(x-sweep)>Math.max(1.5,span*.52))continue;break
        case 'split':
          a+=part*Math.round(Math.min(w*.22,Math.max(2,part<0?left:w-1-right))*(1-Math.cos(rad))/2)
          break
      }
      if(a>=0&&a<w&&b>=0&&b<h)f[b*w+a]=1
    }
    if(effect==='type'&&k<18&&cursor<w)for(let y=1;y<h-1;y++)f[y*w+cursor]=1
    if(effect==='scan'){
      const x=Math.round(sweep)
      f[x]=f[(h-1)*w+x]=1
    }
    return f
  }
  function phase(i,cycles,active){
    return Math.min(i,active-1)*cycles%active
  }
  // Source frames are never modified. The pixel editor uses the same
  // transformations as editable text so converting freezes exactly one pass.
  function remix(frames,w,h,id,cycles=1,active=frames.length){
    switch(id){
      case 'back':return frames.slice().reverse()
      case 'pendulum':return frames.concat(frames.slice(1,-1).reverse())
      case 'stretch':return frames.flatMap(f=>[f,f])
      case 'thin':return frames.filter((_,i)=>!(i%2))
      default:return frames.map((f,i)=>effectFrame(f,w,h,id,phase(i,cycles,active),active))
    }
  }
  function plan(m,w,h,light) {
    const isPixel=!!m.frames.length
    // Whitespace alone must not replace a standalone effect with a scrolling blank.
    const text=isPixel?null:ledText(m.text.trim()?m:{...m,text:''},h)
    let sw=isPixel?w:text.width
    const base=isPixel?m.frames.map(s=>Uint8Array.from(s,Number)):[text.pixels]
    const fallback=sw>w&&!horizontal(m.effect)
    let effect=fallback?'left':m.effect
    let second=!isPixel&&secondary.has(m.secondEffect)?m.secondEffect:null
    let note=''
    if(effect==='still'&&isSequence(second)){
      note='Wähle zuerst einen bewegten Effekt, um den Ablauf zu ändern.'
      second=null
    }
    // A long text needs a moving window. Apply both chosen effects to it,
    // unless one is already a scroll, in which case that sets the direction.
    const scrollUnderBoth=fallback&&second&&!horizontal(second)&&m.effect!=='still'
    // Standbild plus a direction should scroll the unpadded glyphs natively.
    const scrollSecond=(horizontal(effect)||effect==='still')&&horizontal(second)
    const firstStatic=effect==='still'||scrollSecond&&(horizontal(m.effect)||m.effect==='still')
    const secondSpeed=second&&!isSequence(second)?num(m.secondSpeed,1,8,m.speed):m.speed
    let outputSpeed=firstStatic?secondSpeed:m.speed,cycles=[1,1],active
    if(scrollSecond){
      if(horizontal(m.effect))note='Bei zwei Laufschriften gilt die zweite Richtung.'
      effect=second
      second=horizontal(m.effect)||m.effect==='still'?null:m.effect
    }
    const scroll=horizontal(effect)
    const centered=scroll||isPixel?base[0]:slice(base[0],sw,w,h,Math.floor((w-sw)/2))
    const custom=!contains(modes,effect)
    let mode=custom?5:modes[effect]
    let source
    if(second||custom){
      const limit=Math.floor((8192-64)/(6*h))
      let n=lengthOf(effect==='still'&&second?second:effect)
      if(scroll){
        // Typically two columns per frame. Leave room for time transforms
        // and bound even the longest name to one device's frame capacity.
        const copies=second==='pendulum'||second==='stretch'?2:1
        n=Math.min((w+Math.ceil(sw/8)*8)/2,Math.floor(limit/copies))
      }else if(horizontal(second))n=w
      if(second&&!firstStatic&&secondSpeed!==m.speed){
        // Reserve room for other playlist entries unless the text itself needs it.
        const mix=Tempo.duet(m.speed,secondSpeed,n,Math.max(n,Math.min(limit,96)))
        n=mix.count
        outputSpeed=mix.outputSpeed
        cycles=mix.cycles
        active=mix.active
      }
      // When the second layer scrolls a wide text it must provide the moving
      // window first. Keep each clock attached to its original layer.
      active??=[n,n]
      const layer=scrollSecond?1:0
      source=Array.from({length:n},(_,i)=>{
        const step=phase(i,cycles[layer],active[layer])
        return scroll?motion(base[0],w,h,mode,step/active[layer],sw):effectFrame(centered,w,h,effect,step,active[layer])
      })
      if(scrollUnderBoth)source=remix(source,w,h,m.effect,cycles[0],active[0])
      if(second)source=remix(source,w,h,second,cycles[1-layer],active[1-layer])
      mode=5
    }else source=scroll||effect==='frames'?base:[centered]
    if(mode>=2)sw=w
    const frames=light?.raster?source.map(f=>BadgeLight.mask(f,sw,light.keep)):source
    const tiles=Math.ceil(sw/8)*frames.length
    const timing=Tempo.timing(mode,outputSpeed,frames.length,w,sw)
    // Check the whole rendered loop. A jet can enter after a blank first frame.
    // The badge adds the laser and running border itself, as in preview().
    const empty=!m.border&&mode!==modes.laser&&!frames.some(f=>f.includes(1))
    return {w,h,sw,frames,mode,tiles,...timing,outputSpeed,cycles,active,firstStatic,fallback,note,missing:!!text?.missing,
      empty,m,custom:custom||!!second}
  }
  function preview(p,ms) {
    const {mode,w,h,sw,duration,frames,m}=p
    const t=(ms%duration)/duration
    let out=mode===5?frames[Math.floor(t*frames.length)]:motion(frames[0],w,h,mode,t,sw)
    if(m.blink&&Math.floor(ms/420)%2)out=new Uint8Array(w*h)
    if(m.border) {
      out=out.slice()
      let i=-Math.floor(ms/105)
      const mark=(x,y)=>{out[y*w+x]=((i++)&3)<2?1:0}
      for(let x=0;x<w;x++)mark(x,0)
      for(let y=1;y<h-1;y++)mark(w-1,y)
      for(let x=w-1;x>=0;x--)mark(x,h-1)
      for(let y=h-2;y>0;y--)mark(0,y)
    }
    return out
  }
  // Sample exactly one preview cycle. Align frame boundaries before rounding
  // to GIF centiseconds so fractional delays never accumulate across a loop.
  function gif(p,color,brightness){
    const steady=p.mode===4&&!p.m.blink&&!p.m.border
    const sourceCount=p.mode===5?p.frames.length:p.mode<2?p.w+Math.ceil(p.sw/8)*8:0
    const count=steady?1:Math.min(240,sourceCount&&!p.m.blink&&!p.m.border?
      sourceCount:Math.max(sourceCount,Math.ceil(p.duration/40)))
    const frames=[],delays=[]
    const total=Math.max(2*count,Math.round(p.duration/10))
    for(let i=0;i<count;i++){
      const pixels=preview(p,(i+.5)*p.duration/count).join('')
      const delta=Math.round(total*(i+1)/count)-Math.round(total*i/count)
      if(frames.at(-1)===pixels&&delays.at(-1)+delta<=65535)delays[delays.length-1]+=delta
      else {frames.push(pixels);delays.push(delta)}
    }
    return {width:p.w,height:p.h,color:colors[color],brightness,frames,delays}
  }
  function compile(project,date=new Date()){
    const {items,w,h}=project
    const light=BadgeLight.settings(project)
    const plans=items.map(m=>plan(m,w,h,light))
    const size=Math.ceil((64+plans.reduce((n,p)=>n+p.tiles*h,0))/64)*64
    const bytes=new Uint8Array(size)
    bytes.set([119,97,110,103,0,light.code])
    bytes.set([date.getFullYear()%100,date.getMonth()+1,date.getDate(),date.getHours(),date.getMinutes(),date.getSeconds()],38)
    let pos=64
    plans.forEach(({m,mode,tiles,sw,frames,outputSpeed},index)=>{
      if(m.blink) bytes[6]|=1<<index
      if(m.border) bytes[7]|=1<<index
      bytes[8+index]=((outputSpeed-1)<<4)|mode
      bytes[16+index*2]=tiles>>8
      bytes[17+index*2]=tiles&255
      // Six 8-column tiles per animation frame. A 44-LED display ignores the final four bits.
      for(const f of frames)for(let left=0;left<sw;left+=8)for(let y=0;y<h;y++) {
        let v=0
        for(let x=0;x<8&&left+x<sw;x++) v|=f[y*sw+left+x]<<(7-x)
        bytes[pos++]=v
      }
    })
    const empty=plans.findIndex(p=>p.empty)
    const issue=size>8192?'Speicher voll. Kürze eine Animation oder entferne ein Motiv.':
      empty!==-1?'Motiv '+(empty+1)+' ist leer. Gib Text ein, zeichne etwas oder wähle einen Effekt wie „Überflug“.':''
    return {bytes,plans,size,issue,light}
  }
  globalThis.LED={effects,specials,sequence,isSequence,remix,colors,clamp,item,blank,project,fromArt,validate,resize,slice,plan,preview,compile,gif}
})()
