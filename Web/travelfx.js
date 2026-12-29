// Eight travel effects, rendered directly against the current source frame.
(() => {
  const {min,max,sin,cos,abs,round,floor,PI}=Math
  const wrap=(v,n)=>((v%n)+n)%n
  function frame(src,w,h,id,t){
    t=wrap(t,1)
    const a=2*PI*t,cx=(w-1)/2,cy=(h-1)/2,last=h-1
    const f=Uint8Array.from(src,Number)
    const valid=(x,y)=>x>=0&&x<w&&y>=0&&y<h
    function put(x,y,v=1){
      x=round(x);y=round(y)
      if(valid(x,y))f[y*w+x]=v
    }
    function invert(x,y){
      x=round(x);y=round(y)
      if(valid(x,y))put(x,y,1-src[y*w+x])
    }
    // A one-pixel dark outline separates the foreground from a busy motif.
    function stamp(x,y,rows){
      for(const pass of [0,1])rows.forEach((row,j)=>{
        for(let k=0;k<row.length;k++)if(row[k]==='#'){
          const u=x+k,v=y+j
          if(pass)put(u,v)
          else {put(u-1,v,0);put(u+1,v,0);put(u,v-1,0);put(u,v+1,0)}
        }
        else if(!pass&&row[k]==='.')put(x+k,y+j,0)
      })
    }
    // Use the same offset for the whole loop, even if an animated subject
    // touches the top or bottom row. Fold overflow into the nearest edge.
    function shift(rows){
      if(rows<0){
        f.copyWithin(0,-rows*w)
        f.fill(0,rows*w)
        for(let i=0;i< -rows*w;i++)f[i%w]|=src[i]
      }else{
        f.copyWithin(rows*w,0)
        f.fill(0,0,rows*w)
        for(let i=(h-rows)*w;i<h*w;i++)f[last*w+i%w]|=src[i]
      }
    }
    switch(id){
      case 'trip-train':{
        shift(-2)
        const x=round(t*(w+19))-18
        stamp(x,last-2,['#######  ###  # ','#.#.#.###########',' ## ##   ## ## # '])
        for(let j=0;j<3;j++){
          const p=wrap(t*3+j/3,1)
          if(p<.8)put(x+15-8*p,last-3-p)
        }
        break
      }
      case 'trip-cable':{
        shift(2)
        for(let x=0;x<w;x++)put(x,0,Number((x+round(t*w))%5!==0))
        const x=round((w+7)*t)-7
        stamp(x,0,['  #  ','#.#.#',' ### '])
        stamp(w-5-x,0,['  #  ','#...#','#####'])
        break
      }
      case 'trip-tunnel':{
        // A rounded railway arch. Its far end becomes the next little portal.
        const u=.5-.5*cos(a)
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const d=abs(x-cx),rise=max(0,cy-y)
          const r=Math.sqrt(d*d+rise*rise*5)
          const edge=4+u*(cx+6)
          if(r>edge)put(x,y,Number(r<edge+1.5||r>edge+3&&r<edge+5))
        }
        for(const s of [-1,1])put(cx+s*(2+u*(cx+8)),last)
        break
      }
      case 'trip-compass':{
        const x=4-round(10*max(0,cos(a))),y=round(cy)
        stamp(x-4,y-4,['   ###   ','  #...#  ',' #.....# ','#.......#','#...#...#','#.......#',' #.....# ','  #...#  ','   ###   '])
        for(let j=-2;j<=3;j++)put(x+j*cos(a),y+j*sin(a))
        for(const s of [-1,1])put(x+2*cos(a)+s*sin(a),y+2*sin(a)-s*cos(a))
        const v=cy+3*sin(a)
        invert(w-2,v)
        if(cos(3*a)>.1)for(const s of [-1,1]){
          invert(w-2+s,v);invert(w-2,v+s)
        }
        break
      }
      case 'trip-sail':{
        shift(-2)
        const x=round(t*(w+11))-10,lift=round(.5+.5*cos(a*3))
        for(let j=0;j<w;j++)if(sin(j*.7-a*3)>.15)put(j,last)
        stamp(x,last-4-lift,['    #    ','   ##    ','  ### #  ','#########',' ####### '])
        break
      }
      case 'trip-road':{
        shift(-2)
        for(let y=0;y<4;y++){
          const x=cx+sin(a+y*.23)*(5+y),r=1+y*y*.75
          for(const s of [-1,1]){
            const prev=cx+sin(a+(y-1)*.23)*(4+y)+s*(1+(y-1)**2*.75)
            for(let k=0;k<=(y?4:0);k++)put(x+s*r+(prev-x-s*r)*k/5,last-3+y-k/5)
          }
          if(wrap(y-floor(t*8),4)<2)put(x,last-3+y)
        }
        break
      }
      case 'trip-palm':{
        const y=round((1+cos(a))*5)
        for(let j=0;j<8;j++){
          const b=j*PI/4
          invert(cx+3*cos(b),y+3*sin(b))
        }
        if(y<last)stamp(cx-1,y-1,[' # ','###',' # '])
        for(const s of [-1,1]){
          const x=(s>0?w-4:3)+s*round(6*max(0,-cos(a))),bend=sin(2*a+s)
          for(let j=0;j<6;j++)put(x+bend*j*j/20,last-j)
          stamp(x+bend-3,last-8,[' #   # ','  # #  ','#######','#  #  #'])
          put(x+s,last-1);put(x+2*s,last)
        }
        break
      }
      case 'trip-stamp':{
        // Touch down, leave a postmark, lift and fade in staggered dashes.
        const lift=round(13*max(0,cos(a))),x=w-8
        if(t<.5)stamp(x-5,-lift,['   #####   ','  #     #  ',' #  ###  # ','#  #   #  #','#  #   #  #','#  #   #  #','#  #   #  #','#  #####  #',' #       # ','  #     #  ','   #####   '])
        else for(let j=0;j<36;j++){
          const b=j*PI/18
          if(j%6>=max(0,(t-.75)*24))invert(x+5*cos(b),cy+5*sin(b))
        }
        const reach=round(min(1,max(0,(t-.22)*3),(1-t)*4)*(w-14))
        for(let k=0;k<reach;k++)for(const s of [-1,1]){
          const u=x-6-k,v=cy+s*(cy-.6)+sin(k*.6)
          if(k%3)invert(u,v)
        }
        if(t<.25)for(let k=0;k<3;k++)invert(w-1-k,round(t*32))
        break
      }
    }
    return f
  }
  globalThis.TravelFX={frame,effects:[
    ['trip-train','Zugfahrt','locomotive'],['trip-cable','Seilbahn','gondola'],['trip-tunnel','Tunnelfahrt','tunnel'],['trip-compass','Kompass','compass'],
    ['trip-sail','Segeltörn','boat'],['trip-road','Landstraße','road'],['trip-palm','Palmenstrand','palm'],['trip-stamp','Poststempel','stamp']
  ]}
})()
