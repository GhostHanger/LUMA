// Monochrome instrumentation and airborne silhouettes. All motion depends
// only on phase so a remix needs no state from the previous source frame.
(() => {
  const effects = [
    ['tech-radar','Radar','radar'], ['tech-sonar','Sonar','sonar'],
    ['tech-camo','Tarnmuster','camo'], ['tech-jet','Überflug','jet'],
    ['tech-chute','Fallschirm','chute'], ['tech-radio','Funkwellen','radio'],
    ['tech-rope','Abseilen','rope'], ['tech-track','Kettenlauf','track']
  ]
  const {sin,cos,abs,min,max,round,floor,hypot,PI}=Math
  const tau=2*PI
  const unit=x=>min(1,max(0,x))
  const aircraft=[
    '    ##      ',
    '     ##     ',
    '##   ###    ',
    ' ##   ####  ',
    '  ##########',
    ' ##   ####  ',
    '##   ###    ',
    '     ##     ',
    '    ##      '
  ]
  const canopy=['   ###   ',' .#####. ','##.###.##','#########',
    ' # . . # ','  # . #  ','   #.#   ','   ###   ','   #.#   ','   ###   ']
  // Stagger the seams to keep the camouflage patches irregular on both widths.
  const camo=[
    '110001111001100011110001',
    '011100110000111000010011',
    '001101000111110010011110',
    '111001110011000111100110',
    '100011110010011100000011',
    '001100001110001001111100'
  ]
  function frame(src,w,h,effect,t){
    t%=1
    const f=Uint8Array.from(src,Number), a=t*tau, cx=(w-1)/2, cy=floor((h-1)/2)
    const pos=(x,y)=>(x>=0 && x<w && y>=0 && y<h)?w*y+x:-1
    function dot(x,y,v=1){
      const n=pos(round(x),round(y))
      if(n>=0) f[n]=v
    }
    // Thin foreground silhouettes keep a one-pixel keyline on dense pictures.
    function stamp(x,y,rows){
      for(const ink of [0,1])rows.forEach((row,j)=>{
        for(let i=0;i<row.length;i++){
          if(row[i]==='#'){
            if(!ink){
              dot(x+i-1,y+j,0);dot(x+i+1,y+j,0)
              dot(x+i,y+j-1,0);dot(x+i,y+j+1,0)
            } else dot(x+i,y+j)
          } else if(!ink && row[i]==='.')dot(x+i,y+j,0)
        }
      })
    }
    // A trace passes behind the strokes of the name. Use dark traces on
    // uninterrupted areas of light so negative pictures also animate.
    function trace(x,y){
      x=round(x);y=round(y)
      const n=pos(x,y)
      if(n<0)return
      const v=+src[n]
      let same=false,opposite=false
      for(const k of [pos(x-1,y),pos(x+1,y),pos(x,y-1),pos(x,y+1)]){
        if(k<0)continue
        if(+src[k]===v)same=true
        else opposite=true
      }
      if(opposite && (same || v))return
      f[n]=1-v
    }
    switch(effect){
      case 'tech-radar':{
        const x=round(w+4-9*unit(min(5*t-.7,5*(1-t)-.7)))
        // A round display slides in. Returns linger behind the rotating arm.
        for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
          const d=hypot(i,j)
          if(d<4.5)dot(x+i,cy+j,+(d>=3.5))
        }
        for(let r=0;r<=3;r+=.5)dot(x+r*cos(a),cy+r*sin(a))
        for(const [u,v] of [[2,1],[-2,1],[-1,-2],[2,-2]]){
          const delay=(a-Math.atan2(v,u)+tau)%tau
          if(delay<2.6)dot(x+u,cy+v)
        }
        for(let j=0;j<4;j++)trace((w-10)*((t+j/4)%1),0)
        break
      }
      case 'tech-sonar':{
        // Two expanding echoes emitted from the lower centre of the frame.
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const d=hypot((x-cx)*.82,h-1-y)
          const q=(d-24*t+24)%24
          if(q<1 || (q>9 && q<10))trace(x,y)
        }
        const r=round(1+2*abs(sin(a)))
        for(let k=-r;k<=r;k++)dot(w/2+k,h-1)
        dot(w/2,h-2)
        break
      }
      case 'tech-camo':{
        // A broken diagonal edge peels away the pattern. Hold the full
        // source for roughly half the loop before the patches close again.
        const edge=min(t/.34,(1-t)/.28)*1.5
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const j=floor(y/2),i=floor(x/2)
          const seam=(i*3+j*5)%9/30
          if(i*2/w+j*.045+seam>=edge)dot(x,y,+camo[j][i])
        }
        break
      }
      case 'tech-jet':{
        const x=round(-12+(w+32)*t)
        const path=u=>cy+1-2*sin(PI*unit((u+6)/(w+8)))
        for(let j=1;j<=20;j++){
          if(j>11 && j%3===0)continue
          for(const d of [-1,1])trace(x-j,path(x-j)+d*(1+j*.08))
        }
        stamp(x,path(x)-4,aircraft)
        break
      }
      case 'tech-chute':{
        const x=w-6+round(1.5*sin(a)), y=round((h+12)*t)-11
        stamp(x-4,y,canopy)
        // The landing marker contracts as the load approaches.
        const gap=round(2+4*(1-t))
        for(let i=0;i<3;i++)for(const d of [-1,1])trace(x+d*(gap+i),h-1)
        break
      }
      case 'tech-radio':{
        const high=cy-1
        for(let s=0;s<2;s++){
          const p=(2*t+s)%2, side=x=>s?w-1-x:x
          const x=side(0)
          dot(x,high)
          for(let j=high+2;j<h;j++)dot(x,j)
          dot(side(1),h-1);dot(side(2),h-1);dot(side(1),h-2)
          if(p<1)for(const r of [2+7*p,7*p-2]){
            if(r<1)continue
            for(let j=-high;j<=high;j++)
              if(abs(j)<=r)trace(side(Math.sqrt(r*r-j*j)),high+j)
          }
          if(p<1)for(let k=0;k<6;k++)
            if(k!==2)dot(side(3+round(p*(w-5))-k),0)
        }
        break
      }
      case 'tech-rope':{
        const y=round(-9+(h+10)*t/.82), x=2+round(sin(a))
        const swing=round(1.5*cos(2*a))
        stamp(x,y,['    ##','   ###','#  #  ',' ##.# ','  ### ',' ###  '])
        const end=min(y+5,round(h*(1-t)/.18))
        for(let j=0;j<end;j++)dot(x,j)
        for(let j=0;j<3;j++){
          dot(x+1+j,y+6+j)
          dot(x+4+j,y+5+round(j*swing/2))
        }
        dot(x+4,y+8);dot(x+6,y+6+swing)
        break
      }
      case 'tech-track':{
        // Opposing belts and turning sprockets leave the centre untouched.
        for(const s of [-1,1]){
          const y=s===1?0:h-1, x=s===1?2:w-3
          for(let j=3;j<w-3;j++){
            const p=(j+24-s*round(24*t))%4
            dot(j,y,+(p!==3))
            if(p===1)trace(j,y+s)
          }
          for(let j=0;j<h;j++){
            const u=round(2*Math.sqrt(max(0,1-(2*j/(h-1)-1)**2)))
            dot(x-s*u,j)
          }
          trace(x,cy)
          for(let k=0;k<5;k++){
            const r=a+k*tau/5
            trace(x+2*cos(r),cy+2*sin(r))
          }
        }
        break
      }
    }
    return f
  }
  globalThis.TechFX={effects,frame}
})()
