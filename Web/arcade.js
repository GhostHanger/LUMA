// Original arcade vignettes. Every moving background travels one or more
// whole periods, including where the badge joins the last and first frames.
(() => {
  const { abs, sin, cos, PI, round, floor, min, max } = Math
  const wrap = (i,n) => ((i % n) + n) % n
  const lerp = (a,b,t) => a+(b-a)*t
  const jump = t => t<0 || t>1 ? 0 : 4*t*(1-t)

  globalThis.drawArcade = ({w,h,cx,cy,loop,dot,line,sprite,spark}) => {
    const bottom=h-1
    const game=(id,name,n,paint,speed=7)=>loop('arc-'+id,name,speed,n,paint,'Gaming')
    function clear(x,y,a,b){
      for(let j=y;j<=b;j++)for(let k=x;k<=a;k++)dot(k,j,0)
    }
    function burst(x,y,age,count=6){
      if(age<0 || age>=6)return
      for(let j=0;j<count;j++){
        const a=2*PI*j/count
        dot(x+(1.45*age+1)*cos(a),y+(age+1)*sin(a)+age*age*.08)
      }
    }
    function wind(i,n){
      for(let j=0;j<7;j++){
        const x=wrap(13*j-round(w*i/n*(1+j%2)),w)
        const y=j%2 ? h-2-(j%3) : j%3
        dot(x,y)
        if(j%3)dot((x+1)%w,y)
      }
    }
    // A little biped with a single horizontal visor and a rear aerial.
    game('runner','Sprungroboter',cx,(i,t)=>{
      const x=14,gap=wrap(x+4-i*2,w)-4
      const lift=round(2*jump(wrap(i+6,cx)/12))
      const y=bottom-8-lift
      for(let j=0;j<w;j++)if(wrap(j-gap+4,w)>8){
        dot(j,bottom)
        if(wrap(j+i*2,w)%4<2)dot(j,bottom-1)
      }
      for(const a of [gap,gap+w])if(abs(x-a)>5)spark(a,cy-1,2)
      sprite(x-3,y,['#.####.','.######','.##...#','..#####','.####..'])
      if(lift||i%4<2)sprite(x-3,y+5,['..##.##','.##....'])
      else sprite(x-3,y+5,['..##...','..###..'])
      line(x-3,y+3,x-5,y+4);dot(x+2,y+4)
      dot(x-6-lift,y+5)
      const a=wrap(w-2-i,w)
      if(abs(x-a)>7)sprite(a,0,['.##.','####'])
      for(const j of [0,1]) {
        const b=wrap(19*j-i,w)
        if(abs(b-x)>6)dot(b,3-j*2)
      }
    })

    game('turbo','Turbogleiter',24,(i,t)=>{
      wind(i,24)
      const x=cx-10+round(4*sin(t)),y=cy-3+round(.6*cos(t*2))
      clear(x-1,y,x+19,y+6)
      sprite(x,y,[
        '#......####.......',
        '##....##..###.....',
        '###..##.....###...',
        '.###############..',
        '##...#############',
        '..##############..',
        '....###.....###...'
      ])
      for(const dy of [3,5]){
        const end=x-3-(i+dy)%4
        line(x-1,y+dy,end,y+dy)
        dot(end-2,y+dy)
      }
      for(let j=0;j<w;j++)if(wrap(j+round(i*w/12),w)%8<5)dot(j,bottom)
    })

    game('portal','Portalsprung',24,(i,t)=>{
      // Only show the part of the flying crate between the two gates.
      const a=6,b=w-7,n=b-a
      const pos=round(wrap(i+12,24)*n/24),y=cy-2-round(2*sin(t))
      for(const x of [a-2+pos,a-2+pos-n]){
        for(let j=0;j<5;j++)for(let k=0;k<5;k++)if(x+k>=a&&x+k<=b){
          if(!j||!k||j===4||k===4||(j===2&&k===2))dot(x+k,y+j)
        }
      }
      for(const s of [-1,1]){
        const x=s<0?a:b
        for(let k=0;k<28;k++){
          const theta=k*PI/14
          const px=x+s*(1+1.8*cos(theta))
          if((k+i*7/3)%7>1.3||cos(theta)<0)dot(px,cy+4.8*sin(theta))
        }
        spark(x+s*4,cy+round(3*sin(t+s)),2)
      }
      for(let k=0;k<4;k++){
        if(pos>7+k*2)dot(a+pos-5-k*2,y+2)
        dot(cx-7+k*5,bottom)
      }
    })

    game('mining','Asteroidenmine',30,(i,t)=>{
      const x=4+round(1.5*sin(t)),y=cy-3+round(sin(t*2)),rock=w-11
      sprite(x,y,['..#####....','####..##...','##########.','.#####...##','##########.','####..##...','..#####....'])
      dot(x-2,y+2);dot(x-2,y+4);dot(x-3-i%2,y+3)
      dot(cx-1,1);spark(cx+2,bottom-1,cos(t)>.5?2:1);dot(w-2,2)
      const shift=i<20?0:round((30-i)*1.5)
      if(i<15 || i>=20)sprite(rock+shift,cy-4,[
        '...###...','.######..','##..####.','##.######','.########','.####..##','..###..#.','...####..'
      ])
      if(i>=4&&i<15){
        const p=min(1,(i-3)/5)
        line(x+11,y+3,lerp(x+11,rock,p),lerp(y+3,cy,p))
        if(i>8)spark(rock-1,cy,2+i%2)
      }
      burst(rock+3,cy,i-15,9)
      for(let j=0;j<3;j++){
        const p=(i-14-j*2)/10
        if(p>0&&p<1)spark(lerp(rock+2,x+10,p),cy+(j-1)*3*sin(p*PI),j===1?2:1)
      }
    })

    game('bricks','Blocktreffer',28,i=>{
      const t=wrap(i+6,28),k=t<=14?t:28-t
      const x=4+round((w-20)*k/14),y=cy+round(4*sin(2*PI*t/28))
      for(let j=0;j<3;j++)for(let a=0;a<3;a++){
        if(j===1&&a===0&&t>=14&&t<24)continue
        const l=w-14+a*5,r=cy-4+3*j
        line(l,r,l+3,r)
        line(l,r+1,l+3,r+1)
      }
      if(t>=14&&t<24)burst(w-13,cy,t-14)
      line(1,cy-3,1,cy+3);line(2,cy-2,2,cy+2)
      sprite(x-1,y-1,['.#.','###','.#.'])
      const s=t<14?-1:1
      if(k>3&&k<12){dot(x+s*3,y);dot(x+s*5,y+round(cos(t*PI/14)))}
    })

    game('grabber','Greifautomat',32,i=>{
      const a=9,b=w-10
      const x=round(i<10?a:i<19?lerp(a,b,(i-10)/9):i<23?b:lerp(b,a,(i-23)/9))
      const y=2+round(4*jump(i/12))
      line(2,0,w-3,0);line(x-2,1,x+2,1);line(x,1,x,y)
      for(const s of [-1,1]){
        const open=(i<5||i>=21)?1:0
        line(x+s,y,x+s*3,y+1);line(x+s*3,y+1,x+s*(2+open),y+3)
      }
      const cube=(u,v)=>sprite(u-1,v,['###','#.#','###'])
      if(i<6)cube(a,7)
      else if(i<25)cube(x,y+1+max(0,i-21)*2)
      if(i>=23)cube(a-(32-i)*1.25,7)
      line(0,10,a+5,10)
      for(const s of [-1,1])line(b+5*s,bottom-3,b+5*s,bottom)
      if(i>23)spark(b+7,bottom-4,1+i%3)
    },6)

    game('jetpack','Düsenpilot',24,(i,t)=>{
      const x=cx-4+round(4*cos(t)),y=round(1.5+1.5*sin(t))
      for(let j=0;j<6;j++){
        const a=wrap(j*9-round(w*i/24),w)
        if(abs(a-x-4)>7){
          const l=2+round(1.3*sin(j))
          for(let k=0;k<4;k++)line(a+k,bottom,a+k,bottom-l)
          dot(a+2,bottom-1,0);dot(a+1,bottom-l-1)
          if(j%2)dot(a,1)
        }
      }
      sprite(x,y,['....####..','...######.','##.##...##','##.######.','##########','...####...','...##.###.'])
      for(let j=0;j<3;j++)dot(x-1-j,y+5+j+i%2)
      dot(x-5,y+8-i%2)
      spark(w-5,2,i%8<3?2:1)
    })

    game('board','Hovertrick',40,(i,t)=>{
      // Half-pipe, with a bank at each turnaround and a trail from the jets.
      for(let u=0;u<w;u++){
        const rim=bottom-round(7*((u-cx)/cx)**4)
        dot(u,rim)
        if(rim<bottom-1&&u%3===0)line(u,rim+1,u,bottom)
      }
      const x=cx+round((cx-8)*sin(t)),dir=cos(t)>0?1:-1
      const y=bottom-2-round((bottom-8)*sin(t)**4)
      const lean=round(2*sin(t)**5)
      sprite(x-2,y-6,['.###.','##..#','.###.','..#..','.###.','.#.#.'])
      for(const s of [-1,1]){
        line(x,y-3,x+4*s,y-3-s*lean)
        line(x,y,x+5*s,y-s*lean)
        dot(x+6*s,y-1-s*lean)
      }
      if(abs(cos(t))>.32){
        const exhaust=x-6*dir
        line(exhaust,y,exhaust-dir*(2+i%3),y)
        dot(exhaust-4*dir,y-2)
      }else spark(x-dir*6,2,2+i%2)
    })

    game('squad','Sternenstaffel',24,(i,t)=>{
      wind(i,24)
      for(const s of [-1,1]){
        const x=round(cx-5+s*10*cos(t)),y=round(cy-2+s*3*sin(t))
        clear(x-3,y-1,x+11,y+5)
        sprite(x,y,['.###.......','..#####....','###########','..#####....','.###.......'])
        dot(x+6,y+2,0)
        line(x-1,y+2,x-3-i%2,y+2)
        dot(x-6,y+2)
      }
    })

    game('flipper','Flipper',28,i=>{
      const path=[[0,10,8],[6,cx,1],[11,w-6,5],[15,w-11,8],[22,4,3],[28,10,8]]
      const at=k=>{
        const s=wrap(k,28),j=path.findIndex(node=>node[0]>s)
        const [a,x,y]=path[j-1],[b,x2,y2]=path[j]
        return [lerp(x,x2,(s-a)/(b-a)),lerp(y,y2,(s-a)/(b-a))]
      }
      for(const s of [-1,1]){
        const x=s<0?1:w-2,contact=s<0?0:15
        line(x,2,x,7);line(x,7,x-s*4,bottom)
        const l=wrap(i-contact+2,28)
        line(x-s*5,8,x-s*12,l<4?6:bottom)
        const peg=cx+s*8
        sprite(peg-1,1,['.#.','#.#','.#.'])
      }
      for(let j=1;j<=2;j++)dot(...at(i-j))
      const [x,y]=at(i)
      spark(x,y,2)
      dot(x+1,y+1)
    })

    game('islands','Wolkeninseln',30,(i,t)=>{
      const platforms=[7,cx,w-8]
      const heights=platforms.map((_,j)=>7+round(sin(t+j*2)))
      platforms.forEach((x,j)=>{
        const y=heights[j]
        sprite(x-5,y,['###########','.##..####..','...####....','....#......'])
        if(j!==1)sprite(x+(j===0?-6:4),y-4,['.#.','###','###','.#.'])
      })
      const k=i<15?i:30-i,j=k<7.5?0:1,p=k/7.5-j
      const x=round(lerp(platforms[j],platforms[j+1],p))
      const y=round(lerp(heights[j],heights[j+1],p)-3.4*jump(p))
      sprite(x-2,y-3,['.###.','##.#.','#####'])
      dot(x+3*(i<15?-1:1),y-3)
      spark(cx+7,1,i%10<3?2:1);dot(2,2);dot(w-2,0)
    },6)

    game('dunk','Korbleger',30,i=>{
      const rim=w-9
      line(rim+5,0,rim+5,6);line(rim+6,0,rim+6,6)
      line(rim-4,5,rim+4,5)
      const sway=round((i>=16&&i<24?2:0)*sin(i*PI/4))
      for(const s of [-1,1])line(rim+3*s,6,rim+2*s+sway,9)
      for(let j=0;j<3;j++)dot(rim+(j%2?1:-1)+sway/2,6+j)
      const trajectory=k=>{
        const u=k/18
        return k<18?[lerp(3,rim,u),lerp(8,5,u)-5.4*jump(u)]:[rim,5+(k-18)*1.8]
      }
      if(i<23){
        const [x,y]=trajectory(i)
        if(i>2&&i<18){dot(...trajectory(i-2));dot(...trajectory(i-4))}
        sprite(x-1,y-1,['.##.','####','.##.'])
        dot(x+i%2,y,0)
      }
      if(i>=19)burst(rim-7,cy,i-19)
      if(i>=21) {
        const y=bottom-round(4*jump((i-21)/9))-1
        sprite(2,y-1,['.##.','####','.##.'])
      }
      for(let j=2;j<rim-8;j+=6)line(j,bottom,j+3,bottom)
    },6)

    game('mech','Stahlkoloss',24,(i,t)=>{
      const x=cx+round(2*cos(t)),y=round(.5+.5*cos(t*4))
      sprite(x-7,y,[
        '....#..#..#....',
        '....#######....',
        '###.#.....#.###',
        '###############',
        '##..##...##..##',
        '##..#######..##',
        '...#########...'
      ])
      for(const s of [-1,1]){
        const lift=max(0,round(s*sin(t*2)))
        line(x+s*3,y+6,x+s*4,bottom-1-lift)
        line(x+s*2,y+6,x+s*3,bottom-1-lift)
        line(x+s*2,bottom-lift,x+s*6,bottom-lift)
        const hand=x+s*(8+lift)
        line(x+6*s,y+4,hand,y+6-lift)
        sprite(hand-1,y+5-lift,['###','#.#'])
        for(let j=0;j<3;j++)dot(x+s*(13+j*3),bottom-(j+floor(i/2))%2)
        if(lift===0)dot(x+s*8,bottom-1)
      }
      dot(x+round(2*sin(t)),y+2)
    },6)

    game('dash','Kristalljagd',28,(i,t)=>{
      const y=cy+round(1.3*sin(t)),x=11+round(6*jump((i-7)/9))
      for(let j=0;j<3;j++){
        const a=wrap(x+round((j/3-i/28)*w),w)
        if(a>x+5)sprite(a-2,cy-2,['..#..','.#.#.','#...#','.#.#.','..#..'])
        if(a>x&&a<=x+5)burst(x+4,y,x+5-a)
      }
      // The five tips leave a dark, pentagonal hub.
      for(let j=0;j<5;j++){
        const a=2*PI*j/5+t-PI/2
        for(const b of [a-PI/5,a+PI/5]){
          line(x+2*cos(b),y+2*sin(b),x+4.5*cos(a),y+4.5*sin(a))
        }
      }
      for(const j of [0,1,2])line(x-6,y-2+j*2,x-7-(i+j)%3,y-2+j*2)
    })

    game('cannon','Bogenkanone',28,i=>{
      const x=w-9,age=wrap(i+6,28)
      const kick=age<4?round(2*jump(age/4)):0
      sprite(1,bottom-4,['..####....','.######...','##########','#.#.#.#.##','.########.'])
      line(5-kick,bottom-4,9-kick,bottom-8);line(6-kick,bottom-4,10-kick,bottom-8)
      const active=age<14||age>20
      if(active){
        sprite(x-3,cy-3,['..###..','.#...#.','#..#..#','#.###.#','#..#..#','.#...#.','..###..'])
        line(x,cy+4,x,bottom);line(x-3,bottom,x+3,bottom)
      } else burst(x,cy,age-14,10)
      if(age<=14){
        const u=age/14
        const path=q=>[lerp(11,x,q),lerp(2,cy,q)-2.5*jump(q)]
        spark(...path(u),2)
        for(let j=0;j<age;j+=3)dot(...path(j/14))
      }
      line(12,bottom,x-6,bottom)
    })

    game('core','Energiekern',24,(i,t)=>{
      const p=round(2+2*cos(t))
      for(const s of [-1,1]){
        for(let j=0;j<3;j++){
          const x=cx+s*(8+j*4+p)
          for(const d of [-1,1])line(x,cy,x+3*s,cy+3*d)
        }
        for(const y of [-1,1]) {
          line(cx,cy+4*y,cx+s*(p+1),cy)
          line(cx,cy+5*y,cx+s*(p+2),cy)
          dot(cx+7*s,cy+y*4)
        }
        const pulse=wrap(i,12)
        dot(cx+s*(18-pulse),cy)
        dot(cx+s*(19-pulse),cy)
      }
      spark(cx,cy,p>2?2:1)
    })
  }
})()
