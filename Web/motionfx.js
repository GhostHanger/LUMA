// Stateless light and silhouette layers for both text and animated source frames.
(() => {
  const {sin,cos,abs,min,max,round,floor,hypot,PI}=Math
  const tau=PI*2, sides=[-1,1]
  const wrap=(v,n)=>((v%n)+n)%n
  const unit=v=>max(0,min(1,v))

  function frame(src,w,h,id,t){
    t-=floor(t)
    const a=t*tau,cx=(w-1)/2,cy=(h-1)/2,last=h-1
    const f=Uint8Array.from(src,Number)
    const index=(x,y)=>x>=0&&y>=0&&x<w&&y<h?y*w+x:-1
    function put(x,y,v=1){
      const n=index(round(x),round(y))
      if(n>=0)f[n]=v
    }
    const get=(x,y)=>+src[index(x,y)]||0

    // Background particles leave a moat around the strokes. On solid motifs
    // use dark particles, so the same motion survives an inverted bitmap.
    function back(x,y){
      x=round(x);y=round(y)
      const n=index(x,y)
      if(n<0)return
      const v=+src[n]
      if(x>0&&get(x-1,y)!==v||x+1<w&&get(x+1,y)!==v||
         y>0&&get(x,y-1)!==v||y+1<h&&get(x,y+1)!==v)return
      f[n]=1-v
    }
    // A dark edge separates foreground objects from the source pixels.
    function stamp(x,y,rows){
      for(const pass of [0,1])rows.forEach((row,j)=>{
        for(let i=0;i<row.length;i++){
          const u=x+i,v=y+j
          if(row[i]==='#'){
            if(pass)put(u,v)
            else {put(u-1,v,0);put(u+1,v,0);put(u,v-1,0);put(u,v+1,0)}
          }else if(!pass&&row[i]==='.')put(u,v,0)
        }
      })
    }
    function remap(paint){
      f.fill(0)
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        if(get(x,y))paint(x,y)
      }
    }

    switch(id){
      case 'move-prism':{
        // A moving negative window, bounded by two different facets.
        const center=round(t*w)
        for(let x=0;x<w;x++)for(let y=0;y<h;y++){
          const d=wrap(x-center+floor((y-cy)*.8)+w/2,w)-w/2
          if(abs(d)<=2)put(x,y,1-get(x,y))
          else if(abs(d)===4)put(x,y,1)
          else if(abs(d)===3)put(x,y,0)
        }
        break
      }
      case 'move-tear':{
        // Only a narrow strip bends away from the ragged paper edge.
        const seam=[0,1,1,0,-1,-1,0,0,1,2,1,1]
        for(let y=0;y<h;y++){
          const split=round(t*w)+seam[y]
          for(let d=-5;d<=5;d++){
            const x=wrap(split+d,w)
            const shift=abs(d)<2?2:abs(d)<4?1:0
            const v=d<0?y-shift:y+shift
            if(d===0)put(x,y,1)
            else if(abs(d)===1)put(x,y,0)
            else put(x,y,get(x,v))
          }
          if(y===1||y===last-1)put(wrap(split-4,w),y)
        }
        break
      }
      case 'move-press':{
        const squeeze=(.5-.5*cos(a))**2
        const reach=round(2*squeeze)
        remap((x,y)=>put(x,cy+(y-cy)*(1-.43*squeeze)))
        for(const s of sides){
          const y=s===1?reach:last-reach
          for(let j=0;j<w;j++){
            const d=wrap(j+s*round(t*w),w)
            put(j,y,+(d%7<4))
            if(reach>0&&d%7<2)put(j,y-s)
          }
        }
        break
      }
      case 'move-eraser':{
        const x=round(t*w),y=round(cy-2+2*sin(2*a))
        // The image reappears one row at a time behind the eraser.
        for(let j=0;j<h;j++)for(let d=0;d<9;d++){
          const u=wrap(x-d,w)
          if(d+abs(j-cy)*.85<7)put(u,j,0)
        }
        for(let j=0;j<4;j++)put(wrap(x-5-j*2,w),last-((j+floor(24*t))%3))
        for(const u of [x,x-w])stamp(u,y,['  ###',' #.##','##.# ','###  '])
        break
      }
      case 'move-spring':{
        const d=round(5*(.5-.5*cos(a))**2)
        remap((x,y)=>put(cx+(x-cx)*(1-d/cx),y))
        for(const s of sides){
          // Draw two connected coils inward, in the margin freed by the squeeze.
          const edge=s<0?0:w-1
          let previous=0
          for(let y=1;d>0&&y<last;y++){
            const x=round((d-1)*(.5-.5*cos(2*tau*(y-1)/(h-3))))
            for(let j=min(previous,x)+1;j<max(previous,x);j++)put(edge-s*j,y)
            put(edge-s*x,y)
            previous=x
          }
          const y=s<0?0:last
          for(const j of [0,1,4,9]){
            const x=wrap(round(s*t*w)+j,w)
            put(x,y,1-f[y*w+x])
          }
        }
        break
      }
      case 'move-hover':{
        remap((x,y)=>put(x,cy+(y-cy)*.89+.65*sin(a)+(x-cx)*cos(a)/cx))
        for(let j=0;j<6;j++){
          const x=round((j+.5)*w/6+sin(a+j))
          const gap=round(1+cos(a*2+j))
          for(let k=-2;k<=2;k++)put(x+k,last,+(abs(k)<=gap))
          if(gap===0)put(x,last-1)
        }
        for(const j of [0,1,3]){
          const x=wrap(round(t*w)+j,w)
          put(x,0,1-f[x])
        }
        break
      }
      case 'move-beat':{
        const pulse=[0,0,-1,0,1,-1,-4,-1,3,1,0,-1,0]
        const x=round(t*w),y=floor(cy)
        let previous=0
        for(let d=0;d<w;d++){
          const u=wrap(x+d,w)
          if(d<pulse.length){
            const dy=pulse[d]
            for(let k=min(previous,dy);k<=max(previous,dy);k++){
              put(u,y+k-1,0);put(u,y+k+1,0)
            }
            for(let k=min(previous,dy);k<=max(previous,dy);k++)put(u,y+k)
            previous=dy
          }else if(d%4<2)back(u,y)
        }
        break
      }
      case 'move-stitch':{
        for(const s of sides){
          const y=s>0?0:last
          const x=wrap((s>0?0:w-1)+s*round(t*w),w)
          // Each thread moves with its own needle, including at the seam.
          for(let j=0;j<w;j++){
            const u=wrap(x+s*j,w)
            if(j%6<3)put(u,y,1-get(u,y))
            if(j%6===0)back(u,y+s)
          }
          for(let k=-2;k<=2;k++)put(wrap(x+k,w),y,0)
          for(let k=0;k<4;k++)put(wrap(x+s*k,w),y+s*k)
          put(wrap(x+s*2,w),y+s*3);put(wrap(x+s*3,w),y+s*2)
        }
        break
      }

      case 'nature-bubbles':{
        for(let j=0;j<5;j++){
          const p=wrap(t+j*3/5,1),r=1+j%3
          const x=round((j+.5)*w/5+2.35*sin(a+j*4)),y=round(last+r-p*(h+2*r))
          for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++){
            const d=hypot(u,v)
            if(abs(d-r)<.46)back(x+u,y+v)
            else if(d<r-.5)put(x+u,y+v,get(x+round(.6*u),y+round(.6*v)))
          }
          // Keep the glint and the two rims visible against striped motifs.
          for(const d of sides)put(x+r*d,y,1-get(x+r*d,y))
          if(r>1)put(x-1,y-1,1-get(x-1,y-1))
        }
        break
      }
      case 'nature-birds':{
        const x=round(t*w)
        // The leader sets the pace; the wingmen flap slightly later.
        for(let j=0;j<4;j++){
          const u=wrap(x-j*8,w)
          const y=round(1+j*.82+.75*cos(a+j))
          const v=round(sin(a*3-j*.9))
          const wings=['#   #',' # # ','  #  ']
          for(const pos of [u-2,u-2-w,u-2+w]){
            if(v===0)stamp(pos,y,['##.##','  #  '])
            else stamp(pos,y-1,v>0?wings:[...wings].reverse())
          }
        }
        break
      }
      case 'nature-leaves':{
        for(let j=0;j<5;j++){
          const p=wrap(t+j*.4,1)
          const x=round((w+7)*p)-4
          const y=round((cy-1)+(cy-1)*sin(2*tau*p+j))
          const flip=cos(3*a+j)
          const leaf=abs(flip)<.38?['  #',' # ','#  ']:
            flip>0?[' ##','#.#','## ']:['## ','#.#',' ##']
          for(let k=0;k<3;k++)back(x-2-k*2,y+sin(a+k))
          stamp(x,y,leaf)
        }
        break
      }
      case 'nature-surf':{
        // The standing swell lifts only the lower edge of the source.
        const swell=x=>.5+.5*cos(tau*x/w*3-a)
        const x=round(w*t)
        remap((u,v)=>put(u,v-round(swell(u)*(v/last)**2)))
        for(let u=0;u<w;u++){
          const y=last-round(1.7*swell(u))
          put(u,y)
          if(y!==last&&swell(u)>.8)put(u,y+1,0)
        }
        for(const u of [x-3,x-3-w,x-3+w])stamp(u,last-4,['   ### ','  ##  #',' ##  # ','##  #  '])
        for(let d=0;d<3;d++)put(wrap(x+5+d*2,w),last-3-d%2)
        break
      }
      case 'nature-seeds':{
        const x=round(4-9*max(0,-cos(a))),y=4
        for(let j=y;j<h;j++)put(x+round(sin((j-y)*.45)),j)
        for(let j=0;j<9;j++){
          const b=j*tau/9
          for(let r=1;r<=3;r+=.5)put(x+r*cos(b),y+r*sin(b))
          if(j%2)put(x+4*cos(b),y+4*sin(b))
        }
        put(x,y,0)
        for(let j=0;j<3;j++){
          const p=wrap(t+j/3,1)
          const u=round(7+p*(w-6)),v=round(1.5+1.7*sin(tau*p+j))
          stamp(u,v,['# #',' # ','#  '])
        }
        break
      }
      case 'nature-bloom':{
        for(const s of sides){
          const phase=s>0?t:wrap(t+.5,1)
          const length=round((.6-.4*cos(a))*cx)
          for(let j=0;j<length;j++){
            const x=s>0?j:w-1-j
            put(x,last-round(.7+.7*cos(j*.6-a)))
            if(j%5===3)back(x+s,last-2)
          }
          const x=s>0?2:w-3,level=round(3+3*sin(tau*phase))
          for(let j=0;j<level;j++)put(x,last-j)
          stamp(x-2,last-level-2,level>=4?['  #  ',' ### ','##.##',' ### ','  #  ']:[' # # ',' ### ','  #  '])
        }
        // A loose petal coasts along the top of the flowering vine.
        const u=round(w*t)%w
        for(const [x,y] of [[u,0],[wrap(u+1,w),0],[u,1]])put(x,y,1-f[x+y*w])
        break
      }
      case 'nature-aurora':{
        for(let x=0;x<w;x++){
          const u=x/w*tau,beam=.5+.3*sin(2*u-a)+.2*cos(3*u+a*2)
          const depth=round((x%2===0?5:2)*beam)
          for(let j=0;j<depth;j++)back(x,j)
          if(beam>.58)back(x,last)
          if(beam>.82&&x%2)back(x,last-1)
        }
        for(let k=0;k<3;k++){
          const x=wrap(round(w*t)+k*13,w)
          put(x,0,1-get(x,0))
        }
        break
      }
      case 'nature-rain':{
        for(let j=0;j<11;j++){
          const p=wrap(t*(1+j%2)+j*4/11,1)
          const height=round((h+5)*p)-2
          const x=wrap(j*7+round(5*(1-p)),w)
          if(height<last){
            back(x,height);back(x+1,height-1)
            if(j%2)back(x+1,height-2)
          }else{
            const gap=height-last+1
            for(const s of sides){
              const u=wrap(x+s*gap,w)
              put(u,last,1-get(u,last))
              back(u,last-1)
            }
          }
        }
        break
      }
    }
    return f
  }
  globalThis.MotionFX={frame,effects:[
    ['move-prism','Prisma','prism'],['move-tear','Papierriss','torn'],['move-press','Presse','press'],['move-eraser','Radierer','rubber'],
    ['move-spring','Sprungfeder','coil'],['move-hover','Schweben','hover'],['move-beat','Herzlinie','pulse'],['move-stitch','Stickerei','needle']
  ]}
  globalThis.NatureFX={frame,effects:[
    ['nature-bubbles','Seifenblasen','bubbles'],['nature-birds','Vogelschwarm','birds'],['nature-leaves','Blättertanz','leaf'],['nature-surf','Brandung','surf'],
    ['nature-seeds','Pusteblume','seed'],['nature-bloom','Blüten','flower'],['nature-aurora','Polarlicht','aurora'],['nature-rain','Platzregen','shower']
  ]}
})()
