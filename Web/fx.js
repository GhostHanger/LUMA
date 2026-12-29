// Transform a single frame at a normalized phase; the same code powers text,
// stills and the non-destructive preview of a remix of an existing loop.
(() => {
  const reveals=[
    ['assemble','Partikel','particles'],['zip','Reißverschluss','zip'],['fall','Federung','bounce'],['whirl','Wirbel','whirl'],
    ['diagonal','Lichtband','diagonal'],['roll','Walze','roll'],['mosaic','Mosaik','grid'],['flipIn','Aufklappen','flip']
  ]
  const layers=[
    ['orbit','Orbit','orbit'],['sparks','Funken','spark'],['wind','Fahrtwind','wind'],['water','Spiegelung','water'],
    ['jelly','Gummi','jelly'],['stars','Sternflug','stars'],['shake','Beben','shake'],['marquee','Lauflicht','marquee']
  ]
  const packs=[['Gaming',GameFX],['Magie',MagicFX],['Party',PartyFX],['Technik',TechFX],
    ['Neon',NeonFX],['Kino',CinemaFX],['Dynamik',MotionFX],['Natur',NatureFX],
    ['Reise',TravelFX],['Retro',RetroFX],...PlusFX.packs]
  const groups=[['Extras',layers],...packs.map(([name,pack])=>[name,pack.effects])]
  const rendered=[...reveals,...groups.flatMap(([,effects])=>effects)]
  const engines=new Map(packs.flatMap(([,pack])=>pack.effects.map(([id])=>[id,pack.frame])))
  const {min,max,cos,sin,round,floor,PI}=Math
  const unit=v=>max(0,min(1,v))
  const hash=n=>{const x=sin(n*123.456+54.321)*12345.67;return x-floor(x)}
  const cycle=(x,n)=>(x%n+n)%n
  function frame(src,w,h,effect,t) {
    if(engines.has(effect))return engines.get(effect)(src,w,h,effect,t)
    const f=new Uint8Array(w*h),cx=(w-1)/2,cy=(h-1)/2,r=t*PI*2
    const put=(x,y)=>{x=round(x);y=round(y);if(x>=0&&y>=0&&x<w&&y<h)f[y*w+x]=1}
    const reveal=unit(min(t/.55,(1-t)/.2)),progress=1-(1-reveal)**2
    let top=h,bottom=-1,firstTile=1
    if(effect==='water'||effect==='mosaic'||effect==='fall')for(let j=0;j<src.length;j++)if(+src[j]){
      const y=floor(j/w)
      top=min(top,y);bottom=max(bottom,y)
      if(effect==='mosaic')firstTile=min(firstTile,hash(floor((j%w)/3)+floor(y/3)*31))
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const n=y*w+x
      if(!+src[n])continue
      const u=x-cx,v=y-cy
      switch(effect) {
        case 'assemble':{
          const q=1-unit(reveal*1.3-.3*hash(n))
          put(x+q*w*(hash(n+101)-.5),y+q*h*(hash(n+87)-.5));break
        }
        case 'zip':{
          const q=1-unit(reveal*1.5-(y/h)*.5+.18)
          put(x+(y%2?1:-1)*q*q*w*.46,y);break
        }
        case 'fall':{
          const q=unit(reveal*1.35-hash(floor(x/5))*.35)
          put(x,y-max(0,bottom-1)*cos(q*3.1*PI)*(1-q)**3);break
        }
        case 'whirl':{
          const a=(1-progress)*PI*1.7
          put(cx+progress*(u*cos(a)-v*w/h*sin(a)),cy+progress*(u*h/w*sin(a)+v*cos(a)));break
        }
        case 'diagonal':
          if(x+y<=reveal*(w+h))put(x,y)
          break
        case 'roll':{
          const z=unit((t-.15)/.7)
          put(x,cycle(y-round(h*z*z*(3-2*z)),h));break
        }
        case 'mosaic':
          if(hash(floor(x/3)+floor(y/3)*31)<=firstTile+(1-firstTile)*reveal)put(x,y)
          break
        case 'flipIn':put(cx+u*cos(PI*(1-progress)),y);break
        case 'water':{
          // Keep the seven rows of the classic font intact above a dark waterline.
          const surface=h-5,depth=bottom-top
          const row=surface-round((bottom-y)*min(1,surface/max(1,depth)))
          put(x,row)
          if(surface-row<3)put(x+sin(r+row*1.7)*1.5,surface+2+(surface-row))
          break
        }
        case 'jelly':put(cx+u*(.89+.11*cos(r*2)),cy+v*(.98-.17*cos(r*2))+sin(r+u*.16));break
        case 'shake':put(x+2*sin(4*r),y+sin(6*r));break
        default: put(x,y)
      }
    }
    if(effect==='diagonal'&&reveal<1)for(let y=0;y<h;y++)put(reveal*(w+h)-y,y)
    if(effect==='orbit')for(let j=0;j<7;j++){
      const a=r-.17*j,x=cx+cx*cos(a),y=cy+cy*sin(a)
      put(x,y)
      if(!j){put(x,y-1);put(x,y+1);put(x-1,y);put(x+1,y)}
    }
    if(effect==='sparks')for(let j=0;j<8;j++){
      const x=hash(j)*(w-2)+1,y=hash(j+66)*(h-2)+1,q=cos(r+tauOffset(j))
      if(q>0)put(x,y)
      if(q>.85){put(x-1,y);put(x+1,y);put(x,y-1);put(x,y+1)}
    }
    if(effect==='wind')for(let j=0;j<6;j++){
      const x=hash(j)*w-t*w
      for(let k=0;k<j%4+2;k++)put(cycle(round(x)+k,w),[0,1,h-1,h-2,0,h-1][j])
    }
    if(effect==='stars')for(let j=0;j<18;j++){
      const q=cycle(t+hash(j+55),1)**2, a=j*2.4
      put(cx+q*w*cos(a),cy+q*h*sin(a))
    }
    if(effect==='marquee') {
      const len=2*(w+h-2)
      for(let k=0;k<4;k++)for(let d=0;d<6;d++){
        const s=cycle(round((t+k)*len/4)-d,len)
        if(s<w)put(s,0)
        else if(s<w+h-1)put(w-1,s-w+1)
        else if(s<2*w+h-2)put(2*w+h-3-s,h-1)
        else put(0,len-s)
      }
    }
    return f
  }
  function tauOffset(j){ return j*2*PI/8 }
  globalThis.FX={groups,rendered,frame}
})()
