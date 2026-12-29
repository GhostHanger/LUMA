// Original pixel scenes for the 40th Chaos Communication Congress.
(() => {
  globalThis.drawCongress = ({ w,h,cx,cy,loop,dot,line,sprite,spark }) => {
    const {round,floor,sin,cos,min,max,PI} = Math
    const scene = (id,name,n,paint,speed=7) => loop('c3-'+id,name,speed,n,paint,'40C3')
    const cache = new Map()
    function glyphs(text,font='classic',bold=false) {
      const key=[text,font,bold].join('|')
      if (!cache.has(key)) {
        const {width,pixels}=ledText({text,font,bold,spacing:1},h)
        const points=[]
        pixels.forEach((v,i)=>{if(v)points.push([i%width,floor(i/width)])})
        cache.set(key,{width,points})
      }
      return cache.get(key)
    }
    function word(text,x,y=0,font,bold,transform=dot){
      const {width,points}=glyphs(text,font,bold)
      const left=x??floor((w-width)/2)
      for(const [a,b] of points) transform(left+a,y+b)
      return width
    }
    // Sliding chevrons, with a bright 9-row type treatment.
    scene('signal','40C3 · Signal',20,(_,t)=>{
      sprite(cx-13,1,[
        '...##...####....####.#####',
        '..###..##..##..##........#',
        '.####..##..##.##.........#',
        '##.##..##..##.##........##',
        '##.##..##..##.##......###.',
        '######.##..##.##........##',
        '...##..##..##.##.........#',
        '...##..##..##..##........#',
        '...##...####....####.#####'
      ])
      for(const s of [-1,1]){
        const x=cx+(s>0?-1:0)+s*14
        for(let j=0;j<2;j++) {
          const d=(j*4+8*t/(2*PI))%8
          const tip=x+s*d,r=Math.min(2.6+cos(t),8-d)
          for(const y of [-1,1])line(tip,cy,tip+s*r,cy+y*r)
        }
      }
    })
    scene('start','40C3 · Start',28,(i,t)=>{
      const x=cx-17, lift=round(1.7*(1-cos(t)))
      const y=2-lift
      sprite(x,y,['....#....','...###...','..#####..','..##.##..','..#####..','..#####..','.#######.','##.###.##'])
      line(x+4,y+8,x+4,y+8+i%3)
      if(i%3!==1){dot(x+3,y+8);dot(x+5,y+8)}
      for (const [a,b] of [[1,2],[5,7],[11,4],[12,10]])dot(x+a-2,(b+i*11/14)%11)
      word('40C3',cx-5,0,'classic')
      for(let j=0;j<4;j++)dot(cx-4+j*6,10-((i+j)%4===0?1:0))
    })
    scene('terminal','Terminal',32,i=>{
      const cmd='40C3'
      const n=min(4,max(0,i<24?floor((i+2)/4):floor((32-i)/2)))
      const x=cx-19
      line(x,3,x+3,6);line(x+3,6,x,9)
      const a=n?word(cmd.slice(0,n),x+7):0
      if(n!==4||i%8<4)line(x+9+a,9,x+13+a,9)
      if(n===4&&i>=17&&i<24)line(x+9+a,8,x+13+a,8)
      // Two scan lines frame the command without crossing the glyphs.
      for(let j=0;j<7;j++){
        const u=(round(w*i/32)+j)%w
        if(j!==2){dot(u,0);dot(w-1-u,h-1)}
      }
    })
    scene('model','Model Citizens',32,i=>{
      i=(i+7)%32
      const wordNo=floor(i/16), q=i%16
      const caption=wordNo?'CITIZENS':'MODEL'
      // A scanner exchanges one part of the word at a time. Never scroll
      // both words completely off the short display.
      const scan=round(max(0,q-9)*w/7)
      word(caption,undefined,0,'classic',false,(x,y)=>{if(x>=scan)dot(x,y)})
      if(scan){
        word(wordNo?'MODEL':'CITIZENS',undefined,0,'classic',false,(x,y)=>{if(x<scan-2)dot(x,y)})
        line(scan-1,1,scan-1,h-2)
      }
      for(let k=0;k<4;k++){
        dot((i*3+k*11)%w,0)
        dot(w-1-(i*3+k*11)%w,h-1)
      }
      if(!wordNo)for(const x of [1,w-2])line(x,cy-1,x,cy+1)
    },6)
    scene('engel','Chaosengel',16,(i,t)=>{
      const lift=round(sin(t))
      for(const s of [-1,1]){
        const at=(d,y)=>dot(cx+(s<0?-1:0)+s*d,y+lift)
        for(let x=0;x<5;x++){at(x,1);at(x,3)}
        at(5,2)
        for(let x=0;x<4;x++)for(let y=5;y<9-x;y++)at(x,y+(x===0?1:0))
        for(let feather=0;feather<3;feather++){
          const len=15-3*feather
          for(let j=0;j<len;j++){
            const offset=round((.20+.13*sin(t-feather*.4))*j)
            at(5+j,6+2*feather-offset)
          }
        }
      }
    })
    scene('mate','Matepause',24,(i,t)=>{
      const left=cx-18
      sprite(left,0,['..###..','...#...','..###..','.#####.','#######','#.....#','#.#.#.#','#..#..#','#.....#','#######','.#####.'])
      for(const a of [0,1,2,3]){
        const k=(i+a*6)%24
        dot(left+8+round(1.3*sin(t+a)),10-k/2)
      }
      word('MATE',cx-5,0,'classic',false,(x,y)=>dot(x,y+round(sin(t+(x-cx)*.28))))
    })
    scene('zeit','23:42',24,(i,t)=>{
      word('23:42',undefined,0,'classic',true,(x,y)=>{
        if(Math.abs(x-cx+.5)>1.5||i<14)dot(x,y)
      })
      for(const s of [-1,1]) {
        const x=cx+(s<0?-1:0)+s*18
        const rise=round(3.2*sin(t))
        spark(x+round(1.5*cos(t)),cy+rise,2)
        for(let j=1;j<=4;j++)dot(x+1.5*cos(t-j*.32),cy+3.2*sin(t-j*.32))
        dot(x+2*s,cy-rise)
      }
    })
    scene('ccc40','CCC40 · Decode',30,i=>{
      const text='CCC40'
      for(let j=0;j<5;j++) {
        const k=i-j*2
        // Keep unresolved columns steady between individual decode steps.
        const ch=k>=4&&i<25+j?text[j]:'01<>#$'[(j+floor(max(0,min(i,28-i)-j)/2))%6]
        word(ch,cx-17+j*7,0,'classic',true)
      }
      const dots=round(14*min(1,i/13,(30-i)/4))
      for(let k=0;k<dots;k++){dot(cx+k,10);dot(cx-1-k,10)}
      if(i>=12&&i<=25)for(let k=0;k<3;k++)dot(cx-14+2*(i-12)+k,10,0)
    })
    scene('route','Datenpakete',24,(i,t)=>{
      word('CCC',undefined,0,'classic',true)
      for(const s of [-1,1]) {
        const x=d=>cx+(s<0?-1:0)+d*s
        for(const j of [-1,1]){
          const y=cy+4*j
          line(x(12),cy+j,x(15),y);line(x(15),y,x(20),y)
          const k=(i+(j>0?12:0))%24
          const d=20-k/3,b=cy+j*min(4,9-k/3)
          spark(x(d),b,2)
          dot(x(d-1),b-j,k%3===0?1:0)
          dot(x(d+1),b+j,k%3===2?1:0)
        }
        spark(x(18),cy,1+round(.6+.75*cos(t*s+2)))
      }
    })
    scene('hafen','Moin Hamburg',24,(i,t)=>{
      word('MOIN',cx-19)
      const x=cx+12
      const y=6+round(.6*sin(t))
      line(x,y,x,y-5); line(x,y-5,x+4,y-2);line(x,y-2,x,y-2)
      line(x-2,y-2,x-4,y)
      line(x-6,y+1,x+6,y+1);line(x-4,y+2,x+4,y+2)
      for(let k=0;k<16;k++)if((i+k)%6<4)dot(x-8+k,10+round(.55*cos(t*4+k)))
    })
    scene('gleiter','Gleiter',24,i=>{
      // Four successive generations of the diagonally moving five-cell glider.
      const glider=[['.#.','..#','###'],['#.#','.##','.#.'],['..#','#.#','.##'],['#..','.##','##.']]
      for(let j=0;j<9;j++){
        const d=floor(i/4),phase=i%4
        const x=j*6+d+(phase===3?1:0)-4
        const y=(d+(phase?1:0)+j)%5
        sprite(x,y+1,glider[phase])
      }
      for(let x=0;x<w;x+=3)dot(x,10)
    },6)
    scene('chaos','Chaos im Orbit',28,(_,t)=>{
      word('CHAOS',undefined,0,'classic',true)
      for (const a of [t,t+PI]){
        const x=cx-.5+(cx-2)*cos(a), y=cy+(cy-.3)*sin(a)
        spark(x,y,2)
        for(let i=1;i<=3;i++)dot(cx-.5+(cx-2)*cos(a-.13*i),cy+(cy-.3)*sin(a-.13*i))
      }
    })
  }
})()
