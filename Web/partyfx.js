// Small, silent stage effects for single frames and animated remixes.
(() => {
  const effects = [
    ['partyfx-fireworks','Feuerwerk','fireworks'], ['partyfx-confetti','Konfettiregen','rain'],
    ['partyfx-notes','Musiknoten','notes'], ['partyfx-footlights','Bühnenlicht','sun'],
    ['partyfx-equalizer','Basspegel','tune'], ['partyfx-balloons','Luftballons','balloons'],
    ['partyfx-disco','Discokugel','disco'], ['partyfx-crowd','Jubel','jump']
  ]
  const {sin,cos,round,floor,min,max,PI} = Math
  const tau = 2*PI
  const note = ['..##.','..#.#','..#..','..#..','###..','###..']
  const pair = ['..####','..#..#','..#..#','..#..#','###.##','##..##']
  const balloon = ['.###.','#.###','#.###','#####','.###.','..#..','.#.#.']

  function frame(src,w,h,effect,t) {
    t%=1
    const f=Uint8Array.from(src,Number), ink=new Uint8Array(w*h), a=t*tau
    const side=(s,x)=>s ? w-1-x : x
    const at=(x,y)=>(x>=0 && x<w && y>=0 && y<h) ? y*w+x : -1
    const dot=(x,y)=>{
      const n=at(round(x),round(y))
      if(n>=0) ink[n]=1
    }
    // Let background particles pass behind thin lettering. On a solid
    // patch they appear in reverse, so inverted artwork works too.
    const back=(x,y)=>{
      x=round(x); y=round(y)
      const n=at(x,y)
      if(n<0)return
      const v=+src[n]
      let same=false, opposite=false
      for(const i of [at(x-1,y),at(x+1,y),at(x,y-1),at(x,y+1)]){
        if(i<0)continue
        if(+src[i]===v)same=true
        else opposite=true
      }
      if(opposite && (same || v))return
      f[n]=1-v
    }
    const stamp=(x,y,rows)=>rows.forEach((row,j)=>{
      for(let k=0;k<row.length;k++) if(row[k]==='#') dot(x+k,y+j)
    })
    switch(effect) {
      case 'partyfx-fireworks':
        for(let s=0;s<2;s++){
          const age=((t+s*.5)%1)*24, x=side(s,5), y=4
          if(age<5){
            // Rising shell with a short, curved tail.
            for(let k=0;k<3;k++){
              const p=(5-age+k)/5
              dot(side(s,5-3*p*p),y+p*(h-y))
            }
          } else if(age<18){
            const p=(age-5)/13, r=1+6*(1-(1-p)**2)
            for(let k=0;k<10;k++){
              if(p>.66 && k%2===0)continue
              const ang=k*tau/10-PI/2
              for(let j=0;j<(p<.52?2:1);j++){
                const d=r-j
                dot(x+d*cos(ang),y+.79*d*sin(ang)+5*p*p)
              }
            }
          }
        }
        break
      case 'partyfx-confetti':
        // Alternate paper strips turn edge-on as they tumble.
        for(let k=0;k<22;k++){
          const q=(t*(1+k%2)+k*7/22)%1
          const x=round((k+.5)*w/22+1.6*sin(tau*q+k)), y=round(q*(h+3))-2
          const angle=a*2+k*1.6
          back(x,y)
          if(cos(angle)>-.5) back(x+cos(angle),y+sin(angle))
          if(k%4===0) back(x-sin(angle),y+cos(angle))
        }
        break
      case 'partyfx-notes':
        for(let s=0;s<2;s++){
          const beat=2*a+s*PI, y=round((h-6)/2+2*sin(beat))
          const x=side(s,3+round(sin(a))-round(7*max(0,cos(a))))
          stamp(x-2,y,s?pair:note)
          for(let k=0;k<3;k++){
            const d=8+k*2
            back(side(s,d),1+cos(beat-k))
            back(side(s,d),h-2+cos(beat-k))
          }
        }
        break
      case 'partyfx-footlights':
        for(let s=0;s<2;s++){
          const aim=side(s,6+(w*.55-6)*(.5+.5*sin(a+s*.7)))
          const x=side(s,2)
          stamp(x-2,h-3,['.###.','#####','#...#'])
          for(let y=0;y<h-3;y++){
            const p=1-y/(h-3), u=x+p*(aim-x)
            back(u-1-3*p,y);back(u+1+3*p,y)
          }
          for(let k=-4;k<=4;k++) back(aim+k,0)
        }
        break
      case 'partyfx-equalizer':
        for(let s=0;s<2;s++)for(let k=0;k<w/4;k++){
          const x=side(s,2*k), r=2*a+k*1.8+s*.6
          const power=.5+.3*sin(r)+.2*cos(a*3+2*k)
          const level=round(1+(h-4)*power*max(0,1-k/4))
          if(k<4){
            const drop=round(h*max(0,cos(a)-.2))
            for(let j=0;j<level;j++)dot(x,h-1-j+drop)
            dot(x,h-3-level+drop)
          } else {
            if(power>.3)back(x,h-1)
            if(power>.7)back(x,h-2)
          }
        }
        break
      case 'partyfx-balloons':
        for(let s=0;s<2;s++){
          const p=(t+.3*s)%1, x=side(s,3+round(1.4*sin(tau*p)))
          const y=h-round((h+12)*p)
          stamp(x-2,y,balloon)
          for(let j=0;j<5;j++)dot(x+sin(a*2+j),y+7+j)
        }
        break
      case 'partyfx-disco':
        for(let s=0;s<2;s++){
          // Suspended mirror balls rise and fall in counterpoint.
          const y=round(-2+5*cos(a+s*PI)), x=side(s,4)
          for(let j=0;j<y;j++)dot(x,j)
          for(let j=0;j<7;j++){
            const r=[1,2,3,3,3,2,1][j]
            for(let k=-r;k<=r;k++)
              if(k===-r || k===r || j===0 || j===6 ||
                (floor(t*8)+k+floor(j/2))%2===0)dot(x+k,y+j)
          }
          for(let k=0;k<4;k++){
            const p=(t+k/4)%1
            const u=side(s,8+p*(w/2-8)), v=k%2 ? 0 : h-1
            back(u,v);back(u+1,v)
            if(p<.32)back(u,v+(k%2?1:-1))
          }
        }
        break
      case 'partyfx-crowd':
        for(let s=0;s<2;s++){
          const x=side(s,4), beat=2*a+s*PI
          const y=h-5-round(2*max(0,cos(beat)))+round(8*max(0,sin(a)))
          stamp(x-1,y,['###','###','.#.','###','###','###','###'])
          for(const d of [-1,1]){
            const lift=round(1+2*cos(beat+.6*d))
            dot(x+d*2,y+2)
            for(let j=min(1,1-lift);j<=max(1,1-lift);j++)dot(x+d*3,y+j)
            dot(x+d*4,y-lift)
          }
        }
        for(let x=10;x<w-9;x+=4){
          const y=h-1-round(.7+.7*cos(a-x*.45))
          back(x,y);back(x+1,y)
          if(y<h-1)back(x,h-1)
        }
        break
    }
    // One dark pixel around foreground objects keeps the silhouettes
    // distinct even when an animated source fills the badge edge to edge.
    for(let n=0;n<ink.length;n++)if(ink[n]){
      if(n>=w)f[n-w]=0
      if(n+w<f.length)f[n+w]=0
      if(n%w)f[n-1]=0
      if(n%w!==w-1)f[n+1]=0
    }
    for(let n=0;n<ink.length;n++)if(ink[n])f[n]=1
    return f
  }
  globalThis.PartyFX={effects,frame}
})()
