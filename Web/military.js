// Vehicles, instruments and field gear in original 1-bit silhouettes.
(() => {
  const {floor,round,abs,cos,sin,PI}=Math
  const sides=[-1,1]
  const tau=2*PI
  const wrap=(v,n)=>((v%n)+n)%n

  globalThis.drawMilitary=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const scene=(id,name,paint,speed=7,n=24)=>loop('mil-'+id,name,speed,n,paint,'Militär')
    const bottom=h-1
    function ground(i,speed=1){
      for(let x=0;x<w;x++){
        const phase=wrap(x+round(i*w*speed/24),w)
        if(phase%8<5)dot(x,bottom)
      }
    }
    function waves(i,y,count){
      for(let x=0;x<w;x++){
        const k=wrap(x+round(w*i/24),w)
        if(k%count<4)dot(x,y-(k%count===1?1:0))
      }
    }
    function ring(x,y,r){
      for(let k=0;k<8*r;k++){
        const a=tau*k/(8*r)
        dot(x+r*cos(a),y+r*sin(a))
      }
    }
    scene('panzer','Kettenpanzer',(i,t)=>{
      const x=cx-13+round(2*sin(t)),y=bottom-10
      const lift=round(.5+.5*cos(t))
      sprite(x+4,y,[
        '.....###.....',
        '...########..',
        '.###########.',
        '#############'
      ])
      line(x+15,y+2,x+26,y+1+lift)
      line(x+24,y+lift,x+26,y+lift)
      line(x+5,y+4,x+2,y)
      sprite(x,y+4,[
        '..##################..',
        '.####################.',
        '######################',
        '.#..................#.',
        '..#................#..',
        '...################...'
      ])
      // Opposite tread travel at top and bottom; hubs turn in place.
      for(let j=0;j<5;j++){
        const u=x+4+3*j
        dot(u,y+7);dot(u+1,y+8)
        dot(u+(i%2),y+8-(i%2))
        dot(u+i%3,y+9,0)
        dot(u+2-i%3,y+6,0)
      }
      for(let j=0;j<3;j++){
        const q=(i+3*j)%8
        dot(x-1-q,y+7-round(q*.42)+j)
        if(q<4)dot(x-q-2,y+7+j)
      }
      ground(i)
    })

    scene('jet','Tiefflug',(i,t)=>{
      const x=cx-12+round(3*sin(t)),y=round(.5+.5*sin(t*2))
      sprite(x,y,[
        '##.......................',
        '.###.....................',
        '..####.......#####.......',
        '...#####....##...###.....',
        '..#####################..',
        '..#######################',
        '...###############.......',
        '........######...........',
        '......#####..............'
      ])
      // Alternating lengths keep the plume attached to the nozzle.
      for(let j=-1;j<=1;j++){
        const n=(j?3:6)+(i+2*j+3)%3
        line(x+1,y+5+j,x-n,y+5+j)
        dot(x-n-2,y+5+j)
      }
      for(let j=0;j<5;j++){
        const a=wrap(j*11-round(w*i/24),w)
        if(a<x-4||a>x+20)line(a,1+j%2,a+3,1+j%2)
      }
      ground(i,2)
    })

    scene('radar','Radarschirm',(i,t)=>{
      ring(cx,cy,5)
      const a=t-PI/2
      line(cx,cy,cx+4.4*cos(a),cy+4.4*sin(a))
      for(const [j,r] of [[3,3],[10,3.8],[16,2.4],[21,3.3]]){
        const d=wrap(i-j,24)
        const angle=tau*j/24-PI/2
        if(d<=7)spark(cx+r*cos(angle),cy+r*sin(angle),d===1?2:1)
      }
      for(const s of sides){
        const x=cx+s*8
        line(x,cy-4,x,cy+4)
        line(x,cy-4,x+3*s,cy-4);line(x,cy+4,x+3*s,cy+4)
        for(let j=0;j<4;j++){
          const length=round(1.5+1.5*cos(t*2+j+s))
          const u=x+s*(4+2*j)
          line(u,cy-length,u,cy+length)
        }
      }
    },6)

    scene('uboot','Periskop',(i,t)=>{
      const x=cx-1+round(2*sin(t)),level=5-round(3*cos(t*2))
      const face=cos(t)>=0?1:-1
      // Only the conning tower and the moving scope break the surface.
      if(level<7){
        line(x-1,level,x-1,8);line(x,level,x,8)
        for(let k=0;k<2;k++)line(x,level+k,x+face*4,level+k)
        line(x+face*4,level,x+face*4,level+2)
      }
      sprite(x-5,7,['..#######..','###########'])
      for(let k=0;k<3;k++){
        const d=(i+k*4)%12
        if(level<6&&d<6)dot(x+face*(6+d),level-d*.35)
      }
      for(let j=0;j<w;j++){
        const phase=wrap(j+i*2,w)
        if(phase%7<4)dot(j,9-(phase%7===1?1:0))
        if(phase%11<3)dot(j,bottom)
      }
      for(const s of sides){
        const u=cx+s*15
        sprite(u-2,1+round(.6*sin(t+s)),['#...#','.###.'])
      }
    })

    scene('konvoi','Konvoi',(i,t)=>{
      for(let j=0;j<2;j++){
        const x=1+j*floor(w/2)+round((j+1)*sin(t)),y=bottom-8
        sprite(x,y,[
          '.########.......',
          '##########.###..',
          '##########.#..#.',
          '##########.#..##',
          '################',
          '.##############.',
          '..#.#......#.#..',
          '..###......###..'
        ])
        for(const dx of [3,12])dot(x+dx+(i%2?1:-1),y+7,0)
        dot(x+17,y+4)
        dot(x+18+i%2,y+4)
      }
      for(const k of [3,14,31]){
        const a=wrap(k-round(i*w/24),w)
        line(a,0,a+3,0)
      }
      ground(i)
    })

    scene('transport','Lastenheli',(i,t)=>{
      const x=cx-10+round(3*sin(t))
      for(const u of [x+3,x+16]){
        const r=round(4+2*cos(t*4))
        line(u-r,0,u+r,0);line(u,0,u,2)
      }
      sprite(x,2,[
        '.####.........####..',
        '.##################.',
        '.###.#.#.#.#.###..##',
        '..##################',
        '....#############...'
      ])
      const d=round(1+cos(t))
      for(const s of sides)line(x+10+4*s,6,x+10+2*s,6+d)
      sprite(x+8,6+d,['#####','#.#.#','#####'])
      for(const s of sides){
        const k=(i+2*s+8)%8
        line(x+10+s*(10+k),bottom-2,x+10+s*(13+k),bottom-2)
        dot(x+10+s*(11+k),bottom)
      }
    })

    scene('sprung','Fallschirmjäger',(i,t)=>{
      for(const s of sides){
        const x=cx+s*10+round(2*cos(t+s))
        const y=round(.5+.5*sin(t+s))
        sprite(x-6,y,[
          '....#####....',
          '..###.#.###..',
          '.###.###.###.',
          '#############',
          '.#....#....#.',
          '...#..#..#...',
          '....#####....',
          '.....###.....'
        ])
        for(const d of sides)line(x,y+7,x+d*(1+round(.5+.5*cos(t*2+d))),y+9)
      }
      for(let j=0;j<5;j++){
        const y=wrap(j*3-i,h)
        const x=j<3?cx+j-1:j===3?1:w-2
        dot(x,y)
      }
    },6)

    scene('fregatte','Fregatte',(i,t)=>{
      const x=cx-14+round(2*sin(t)),y=round(.5+.5*cos(t))
      sprite(x,y,[
        '............#................',
        '..........#####..............',
        '............#................',
        '...........###..####.........',
        '........#########.##.........',
        '...###..################.....',
        '#############################',
        '..#########################..',
        '....####################.....'
      ])
      line(x+23,y+5,x+27,y+4)
      line(x+3,y+5,x+3,y+2)
      const r=round(1.6*cos(t*3))
      line(x+12-r,y,x+12+r,y)
      for(let j=0;j<4;j++)dot(x-2-j,y+7-round((i+j)%3*.5))
      waves(i,bottom,7)
    })

    scene('staffel','Flugformation',(i,t)=>{
      const shift=round(2.5*sin(t))
      for(const j of [-1,0,1]){
        const x=cx-5+j*(12+shift),y=j===0?0:3-shift*.3
        sprite(x,y,[
          '....#....',
          '...###...',
          '...###...',
          '..#####..',
          '#########',
          '...###...',
          '..#####..'
        ])
        const k=(i+(j?2:0))%4
        line(x+4,y+7,x+4,y+7+k)
        dot(x-1,y+k+1)
      }
    })

    scene('fernglas','Fernglas',(i,t)=>{
      for(const s of sides){
        const x=cx+6*s
        ring(x,cy,5)
        for(let d=-4;d<=4;d++){
          const r=floor(Math.sqrt(21-d*d))
          const top=round(1.5+1.6*cos((d+x)*.8+t*2))
          if(abs(top)<r)dot(x+d,cy+top)
          if(top+2<r)dot(x+d,cy+top+2)
        }
        spark(x+round(2*sin(t)),cy-2,1)
        for(let j=0;j<3;j++){
          const a=x+s*(8+2*j),b=j===1?2:1
          line(a,cy-b,a,cy+b)
        }
      }
      line(cx,cy-1,cx,cy+1)
    },6)

    scene('marsch','Gleichschritt',(i,t)=>{
      for(let j=-1;j<=1;j++){
        const x=cx+j*13+round(sin(t)),y=round(.5-.5*cos(t*4))
        sprite(x-4,y,[
          '...####..',
          '..######.',
          '..#######',
          '....###..',
          '.##.##...',
          '.#####...',
          '.#####...'
        ])
        for(const s of sides){
          const step=s*round(2*cos(t*2))
          line(x,y+6,x+step,y+9)
          dot(x+step+1,y+9)
          line(x,y+4,x-step*2,y+5)
        }
      }
      ground(i)
    },6)

    scene('funk','Feldfunk',(i,t)=>{
      sprite(cx-5,0,[
        '........#..',
        '........#..',
        '...##...#..',
        '..#######..',
        '..#.....#..',
        '..#######..',
        '..#.#.#.#..',
        '..#######..',
        '..#.....#..',
        '..#######..',
        '...#####...'
      ])
      for(let k=0;k<4;k++)if((i+k)%5<3)dot(cx-2+k,4)
      for(const s of sides)for(let j=0;j<3;j++){
        const d=wrap(i+8*j,24)/2
        const u=cx+s*(5+d)
        const r=round(1+d*.3)
        line(u,cy-1,u,cy+1)
        for(const v of sides)line(u,cy+v,u-s*(r-1),cy+v*r)
      }
    })

    scene('rang','Rangwinkel',(i,t)=>{
      for(let j=0;j<3;j++)for(const s of sides){
        const y=1+j*3
        line(cx+7*s,y,cx,y+3)
        line(cx+7*s,y-1,cx,y+2)
      }
      for(const s of sides)for(let j=0;j<3;j++){
        const x=cx+s*(11+4*j),y=cy+round(2.5*sin(t+j))
        spark(x,y,floor(i/4)%3===j?3:1)
      }
    },6)

    scene('marken','Erkennungsmarken',(i,t)=>{
      for(const s of sides){
        const x=cx+s*8+round(3*sin(t+s*.3)),y=2+round(.5+.5*cos(t*2+s))
        line(cx+s*3,0,x,y)
        sprite(x-5,y,[
          '.#########.',
          '##.#######.',
          '###########',
          '##..#....##',
          '###########',
          '##....#..##',
          '###########',
          '.#########.'
        ])
        const k=(i+3*s+24)%12
        if(k<8)dot(x-4+k,y+6,0)
        spark(cx+s*18,cy+round(2*sin(t+s)),k<4?2:1)
      }
    },6)

    scene('lager','Feldlager',(i,t)=>{
      const base=bottom
      for(const x of [3,11])for(let j=0;j<5;j++){
        line(x-j,base-5+j,x+j,base-5+j)
        if(j>=3)dot(x,base-5+j,0)
      }
      const x=cx+6
      sprite(x-5,0,[
        '..#######..',
        '.#########.',
        '#.........#',
        '.#..#..#.#.',
        '.#########.',
        '...#...#...'
      ])
      for(const s of sides){
        line(x+2*s,5,x+4*s,base)
        line(x+2*s,5,x-3*s,base-1)
      }
      const end=x-10+round(8*cos(t))
      line(x-5,3,end,base-2)
      line(x-5,3,end+3,base-2)
      line(end-2,base-1,end+2,base-1)
      line(0,base,w-1,base)
      const flag=w-8
      line(flag,base,flag,2)
      for(let j=0;j<7;j++){
        const y=2+sin(t*2-j*.8)
        line(flag+j,y,flag+j,y+1)
      }
      dot(6,1)
    },6)

    scene('kompass','Marschkompass',(i,t)=>{
      ring(cx,cy,5)
      const a=-PI/2+1.25*sin(t)
      for(let k=-3;k<=4;k++)dot(cx+k*cos(a),cy+k*sin(a))
      for(const s of sides){
        line(cx+4*cos(a),cy+4*sin(a),cx+cos(a)+s*sin(a),cy+sin(a)-s*cos(a))
        for(let j=0;j<4;j++){
          const x=cx+s*(8+2*j),r=1+round(1+cos(a*2+j+s+t))
          line(x,cy-r,x,cy+r)
        }
      }
      sprite(1,2,['#..#','##.#','##.#','#.##','#.##','#..#','#..#'])
      sprite(w-5,2,['.##.','#..#','#...','.##.','...#','#..#','.##.'])
    },6)
  }
})()
