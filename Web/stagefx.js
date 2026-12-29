// Fixed phase and no random state: exporting a motif and applying a remix
// to the same 24 source frames produce identical 1-bit pictures.
(() => {
  const {min,max,abs,round,floor,sin,cos,PI,hypot}=Math
  const unit=x=>min(1,max(0,x))
  const mod=(x,n)=>(x%n+n)%n
  function frame(src,w,h,id,t){
    const cy=(h-1)/2,cx=(w-1)/2,a=2*PI*t,k=floor(24*t)
    const f=new Uint8Array(w*h)
    const get=(x,y)=>x>=0&&y>=0&&x<w&&y<h?+src[y*w+x]:0
    const put=(x,y,v=1)=>{
      x=round(x);y=round(y)
      if(x>=0&&y>=0&&x<w&&y<h)f[x+y*w]=v
    }
    const contact=(x,y)=>get(x,y-1)+get(x,y+1)+get(x-1,y)+get(x+1,y)
    const aperture=unit(min(t*2.7,(1-t)*4))
    const pan=(w+14)*t-7
    const grace=1-(1-aperture)**2
    // Pass through the original instead of jumping between opposite extremes.
    const echoOffset=id==='neon-echo'?round(8*sin(a)**3):0
    let hasEcho=false
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const v=get(x,y),u=x-cx,b=y-cy,dx=x-pan
      switch(id){
        case 'neon-bolt':{
          // A jagged, dark-outlined lightning bolt charges the letters.
          const q=x-round((w+7)*unit(min(t*1.9,(1-t)*4)))-3+round(y*.6)-(y>=5?4:0)
          if(q===0||q===1||y===5&&q<0&&q>=-4||q<-2&&v)put(x,y)
          break
        }
        case 'neon-halo':
          if(v||contact(x,y)&&abs(dx)<3)put(x,y)
          break
        case 'neon-comets':
          if(v)put(x,y)
          break
        case 'neon-grid':{
          const z=abs(b)/cy
          if(v||z>.58&&!contact(x,y)&&mod(round(u/(.6+z)+t*8),4)===0)put(x,y)
          break
        }
        case 'neon-trace':
          if(v&&(aperture===1||mod(5*x+3*y,19)/19<aperture))put(x,y)
          break
        case 'neon-helix':
          if(v)put(x,y)
          break
        case 'neon-echo':
          if(v){
            put(x,y)
            // Keep the first point even for a sparse single-pixel drawing.
            if(!hasEcho||(x+3*y)%4===0)put(x+echoOffset,y)
            hasEcho=true
          }
          break
        case 'neon-ripple':{
          const d=hypot(u,b*2)-t*(cx+10)
          if(v)put(x,y+(abs(d)<5?sin(d*.95)*1.8:0))
          break
        }
        case 'cine-iris':{
          const d=hypot(u,b*2.15),radius=1+grace*(cx+5)
          if(v&&d<radius||abs(d-radius)<.66&&aperture<1)put(x,y)
          break
        }
        case 'cine-slat':{
          const p=unit(1.35*aperture-.35*floor(x/6)/7)
          if(v&&x%6<6*p)put(x,y)
          if(p<1&&x%6===floor(6*p)&&y%3===0)put(x,y)
          break
        }
        case 'cine-split':
          // Translate each quadrant as one piece, preserving the letter strokes.
          if(v)put(x+(x<cx?-1:1)*round((1-grace)*w*.18),y+(y<cy?-1:1)*round((1-grace)*3))
          break
        case 'cine-wave':{
          const d=unit((t*1.55-x/w)*3.2)
          if(v)put(x,y-3*sin(d*PI))
          break
        }
        case 'cine-curtain':{
          const r=grace*(cy+1)
          if(v&&abs(b)<=r||abs(abs(b)-r)<=.52&&aperture<1)put(x,y)
          break
        }
        case 'cine-lens':{
          // Inverse mapping fills in gaps when the travelling lens magnifies.
          const d=hypot(dx,b*1.1)
          const s=.68+.32*unit(d/7)
          if(get(round(pan+dx*s),round(cy+b*s)))put(x,y)
          if(d>6.45&&d<7.6&&abs(b)>3)put(x,y)
          break
        }
        case 'cine-strip':
          if(y===0||y===h-1)put(x,y,+((x+k)%4<2))
          else if(v)put(x,y)
          break
        case 'cine-fold':{
          if(v)put(x,cy+b*(.15+.85*grace)+(1-grace)*2*sin(x*PI/6))
          break
        }
      }
    }
    if(id==='neon-comets')for(let j=0;j<3;j++){
      const x=round(mod(t+j/3,1)*(w+12))-6,y=round(cy+sin(a+j*2)*cy)
      for(let d=-1;d<=1;d++)for(let r=-1;r<=1;r++)put(x+d,y+r,+(r===0||d===0))
      for(let r=2;r<8;r++)if(r!==5)put(x-r,cy+sin(a+j*2-r*.14)*cy)
    }
    if(id==='neon-trace'){
      for(const s of [-1,1])for(let x=0;x<w;x++){
        const d=mod(x*s-k*2,w)
        if(d<=5)put(x,s===1?0:h-1)
        if(d===0)put(x,s===1?1:h-2)
      }
    }
    if(id==='neon-helix')for(let x=0;x<w;x++){
      const z=sin(x*.35-a*2)
      for(const y of [round(cy+cy*z),round(cy-cy*z)]){
        if(!contact(x,y)||abs(z)>.92)put(x,y)
      }
    }
    if(id==='neon-ripple')for(const s of [-1,1])for(const y of [0,h-1])put(cx+s*t*(cx+1),y)
    return f
  }
  globalThis.NeonFX={frame,effects:[
    ['neon-bolt','Blitzschlag','flash'],['neon-halo','Glanz','shine'],['neon-comets','Kometen','comet'],['neon-grid','Synthwave','horizon'],
    ['neon-trace','Stromfluss','circuit'],['neon-helix','Doppelwelle','helix'],['neon-echo','Nachbild','echo'],['neon-ripple','Schallwelle','ripple']
  ]}
  globalThis.CinemaFX={frame,effects:[
    ['cine-iris','Irisblende','iris'],['cine-slat','Lamellen','slats'],['cine-split','Vier Ecken','expand'],['cine-wave','La Ola','wave'],
    ['cine-curtain','Breitbild','wide'],['cine-lens','Lupe','search'],['cine-strip','Filmrolle','film'],['cine-fold','Faltpapier','fold']
  ]}
})()
