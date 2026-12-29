// Witch silhouettes and miniature nocturnal landscapes drawn for an 11-row matrix.
(() => {
  globalThis.drawWitches = ({ w,h,cx,cy,loop,dot,line,sprite,spark }) => {
    const {round,sin,cos,floor,max,min,PI} = Math
    const wrap=(v,m)=>(v%m+m)%m
    const magic=(id,name,n,paint,speed=7)=>loop('hexe-'+id,name,speed,n,paint,'Hexen')
    const dust=(i,offset=0)=>{
      for(const [x,y,j] of [[3,3,1],[9,7,5],[w-5,6,9],[w-10,2,6]])
        spark(x,y,[0,1,1,1,2,2,1,1,1,0,0,0][wrap(i+j+offset,12)])
    }
    const rider=[
      '...............##',
      '................###',
      '...............#####',
      '............###########',
      '............##.###.###',
      '..........##....####',
      '.............####...##',
      '.#####.....#####.....##',
      '#############################',
      '.#####........#....#',
      '............##.....###'
    ]
    const hat=[
      '.......####',
      '.....#######',
      '....##..#####',
      '.......#######',
      '......#########',
      '.....###########',
      '....#....####...#',
      '...#.....####....#',
      '######################',
      '...################'
    ]
    const miniHat=['...###','....###','...#####','..#######','###########']
    function stamp(x,y,rows,value=1){
      rows.forEach((s,j)=>{for(let a=0;a<s.length;a++)if(s[a]==='#')dot(x+a,y+j,value)})
    }
    function flight(x,y,i,ink=1){
      stamp(x,y,rider,ink)
      const t=2*PI*i/24
      for(let j=0;j<5;j++)dot(x+10-j,y+5+round(sin(t*3-j*.9)),ink)
      for(let j=0;j<=3;j++)for(const d of [-1,1])
        dot(x+3-j,y+8+d*(1+round(j/3))+round(.65*sin(t*2+j*.4)),ink)
    }
    function crescent(x,y,r=3){
      for(let j=-r;j<=r;j++)for(let k=-r;k<=r;k++)
        if(k*k+j*j<=r*r&&(k-1.6)**2+(j+1.1)**2>r*r)dot(x+k,y+j)
    }
    magic('flug','Hexenflug',24,(i,t)=>{
      const x=cx-14+round(2*cos(t))
      for(const [a,b] of [[2,2],[8,6],[12,3],[16,8],[30,1],[36,5],[40,9]]){
        const s=wrap(a-i*w/24,w)
        if(s<x-1||s>x+29||b<=2&&s<x+12)spark(s,b,b===2||b===5?2:1)
      }
      flight(x,h===12?round((1+sin(t))/2):0,i)
    })
    magic('hut','Flatternder Hexenhut',24,(i,t)=>{
      const lift=round(.5-.5*cos(t))
      hat.forEach((s,y)=>stamp(cx-11+round(max(0,5-y)*.63*sin(t)),lift+y,[s]))
      for(let j=0;j<8;j++)dot(cx+10+j,lift+8-round(j*.3+sin(t*2-j*.6)))
      dust(i)
    })
    magic('besen','Zauberbesen',24,(i,t)=>{
      const x=cx-7+round(3*sin(t)),y=6+round(.9*sin(t*2))
      line(x,y,x+19,2+cos(t));line(x+19,2+cos(t),x+21,2+cos(t))
      for(let j=-2;j<=2;j++){
        line(x-2,y+j*.6,x-8,y+1+j*1.35)
        line(x-8,y+1+j*1.35,x-10,y+1+j*1.5+sin(t*3))
      }
      line(x-1,y-2,x,y+2)
      for(let j=0;j<4;j++){
        const d=wrap(i+j*6,24)
        spark(x-4-d*.62,y-3-.15*d, d<5?2:1)
      }
      spark(w-4,6,i%12<5?2:1)
    })
    magic('mond','Ritt im Vollmond',32,(i,t)=>{
      const x=round((w+32)*wrap(i+15,32)/32)-30
      for(let a=0;a<w;a++)for(let y=0;y<11;y++){
        const moon=((a-cx+.5)/8)**2+((y-5)/5.5)**2<=1
        const local=a-x
        if(moon!==!!(rider[y][local]==='#'))dot(a,y)
      }
      for(const a of [3,w-4])spark(a,3+round(1.3*sin(t+a)),2)
      line(0,10,5,9);line(w-8,10,w-1,8)
    })
    magic('kessel','Hexenkessel',24,(i,t)=>{
      const x=cx-8
      sprite(x,4,['.##############.','..############..','.###..#########.','####.###########','.##############.','..############..','..##........##..'])
      line(cx-4+sin(t)*5,4,cx-7+9*sin(t),1)
      for(let a=0;a<5;a++){
        const p=wrap(i+5*a,12),b=cx-5+a*3+sin(t*2+a)
        if(p<7)dot(b,3-p*.43)
        else if(p<10)stamp(b,0,['.#.','#.#','.#.'])
      }
      for(const s of [-1,1]) {
        const flame=cx+s*11
        for(let j=0;j<4;j++)line(flame+j*s,10,flame+j*s+sin(t*3+j),8-2*cos(t*4+j))
      }
    })
    magic('katze','Kleine Katzenhexe',24,(i,t)=>{
      // The cat follows a looping familiar with its eyes, hat and whiskers.
      const turn=round(2*sin(t)),x=cx-7+turn
      sprite(x,0,['......####','.......####','..#...######..#','..##.##########','###############','..#############','.##############','.##############','..#####..#####','...##########','.....######'])
      for(const k of [-1,1]){
        const a=x+7+k*3
        stamp(a-1,6,i>15&&i<19?['...','###']:['###','###'],0)
        if(i<16||i>=19)dot(a+round(sin(t)),7)
        for(let j=0;j<2;j++)line(x+7+k*6,8+j,x+7+k*11,7+j*3+sin(t*2+k))
      }
      crescent(5,3)
      for(let j=0;j<4;j++){
        const a=t-j*.23
        spark(w-6+3*sin(a),4+3*cos(2*a),j?1:2)
      }
    },6)
    magic('zirkel','Tanz der Hüte',24,(_,t)=>{
      for(let k=0;k<3;k++){
        const x=cx+(k-1)*14-5,y=round(2+1.7*sin(t+2*PI*k/3))
        sprite(x,y,miniHat)
        dot(x+3,y+5);dot(x+7,y+5)
        for(let j=0;j<5;j++)dot(x+2+j,10)
      }
    })
    magic('kugel','Kristallkugel',24,(i,t)=>{
      const x=cx-1
      for(let a=0;a<64;a++){const q=a*PI/32;dot(x+7*cos(q),4+4.25*sin(q))}
      line(x-5,9,x+5,9);line(x-8,10,x+8,10)
      for(let j=-4;j<=4;j++){
        const q=(1-(j/4)**2)*(i>=16&&i<=18?0:1.75)
        dot(x+j,4-q);dot(x+j,4+q)
      }
      if(i<16||i>18)line(x+2*sin(t),3,x+2*sin(t),5)
      for(const s of [-1,1])for(let j=0;j<4;j++){
        const a=t+j*.45
        spark(cx+s*(14+4*cos(a)),5+3*sin(a*2),j===0?2:1)
      }
    })
    magic('frosch','Froschzauber',28,(i,t)=>{
      const x=cx-7
      const frog=['..###.....###','.##.##...##.##','.#####...#####','..###########','..##.#####.##','..###.....###','.#############','##..#######..##','##..#######..##','.#############','###.........###']
      const cut=round(6-7*cos(t))
      for(let j=0;j<11;j++){
        if(j>=cut)sprite(x,j,[frog[j]])
        if(j<cut&&j<10)sprite(cx-11,j,[hat[j]])
      }
      if(cut>0&&cut<11)for(let k=-9;k<=9;k++)dot(cx+k,cut+sin(2*k+t*4))
      dust(i)
    },6)
    magic('haus','Hexenhäuschen',24,(i,t)=>{
      sprite(cx-10,0,['...........##','..........####','......##.######','......##########','.....############','....##############','...###...####...###','..#..#.#.####.#.#..#','.....####..######','.....####..######','...######..########'])
      // The breeze pulls smoke out over the clearing, past the crescent.
      for(let a=0;a<12;a++){
        const v=2.2+1.25*sin(t*2-a*.62)
        if((a+i)%6<5)dot(cx-4-a,v)
        if(a<6)dot(cx-4-a,v-1)
      }
      crescent(4,4);spark(w-5,2,1+i%3)
      for(const s of [-1,1])if((i+4*s+24)%24<8)
        stamp(cx+(s<0?-4:3),6,['###','###'])
      // A black cat crosses the path after the lights come on.
      const cat=round(-6+(cx-5)*i/23)
      stamp(cat,7,['...#.#','.#####','######','.#..#.'])
      line(cat,9,cat-2,7+sin(t*3))
      for(let j=0;j<2;j++) {
        const x=w-6-j*5
        for(let k=0;k<6;k++)line(x-floor(k/2),5+k,x+floor(k/2),5+k)
      }
    },6)
    magic('rennen','Besenrennen',24,(_,t)=>{
      for(const s of [1,-1]){
        const x=cx-7+round(9*s*sin(t)), y=s===1?2:8
        line(x,y,x+15,y-1)
        for(let j=-1;j<=1;j++)line(x+2,y,x-5,y+2*j)
        line(x+1,y-1,x+1,y+1)
        dot(x-8,y);dot(x-11,y)
      }
      for(let j=0;j<2;j++)for(let k=0;k<h;k+=2)dot(w-2+j,k+j)
    })
    magic('spruch','Hokus Pokus',32,i=>{
      const text=i<16?'HOKUS':'POKUS'
      const {pixels,width}=ledText({text,spacing:1,font:'classic'},h)
      const phase=i%16
      pixels.forEach((v,n)=>{
        if(v)dot(cx-floor(width/2)+n%width,floor(n/width)+round(sin(n%width*.25+phase*.4)*max(0,3-min(phase,15-phase))))
      })
      for(const k of [-1,1])spark(cx+k*18,cy+3*sin(i*PI/8+k),1+round(1+cos(i*PI/4)))
    },6)
    magic('wald','Waldflug',32,(i,t)=>{
      for(let j=0;j<6;j++){
        const x=wrap(j*w/6-i*w/32,w)
        const height=j%3+3
        if(x<cx-8||x>cx+9)for(let a=0;a<height;a++)line(x-floor(a/2),h-height+a,x+floor(a/2),h-height+a)
      }
      crescent(w-5,2,2)
      sprite(cx-7,1,['......##','.....###','...#######','.....##','....####.##','##.####.#','###############','##....#'])
      for(let j=0;j<4;j++)dot(cx-9-j,5+round(1.4*sin(t*3+j)))
    })
    magic('hexe','Hexe bei Nacht',24,(i,t)=>{
      const x=cx-19
      sprite(x,round(2+1.7*sin(t)),miniHat)
      const {width,pixels}=ledText({text:'HEXE',font:'classic',spacing:1},h)
      pixels.forEach((v,j)=>{if(v)dot(x+14+j%width,floor(j/width))})
      for(let n=0;n<3;n++)spark(x+1+n*4+sin(2*t+n),9,1+round(cos(t*2+n)))
    })
    magic('zauber','Aus dem Hut',24,(_,t)=>{
      const x=cx-5, y=round((1+cos(t))*3)
      const bunny=['.##.....##.','.#.#...#.#.','..##...##..','..#######..','.##.###.##.','.####.####.','..#######..']
      for(let j=0;j<6-y;j++)sprite(x,y+j,[bunny[j]])
      stamp(cx-9,6,['###################','...#..#######..#...','....###########....','.....#########.....','......#######......'])
      for(const s of [-1,1])for(let j=0;j<3;j++){
        const a=t-.3*j
        spark(cx+(14+4*sin(a))*s,cy+3*cos(2*a+s),j?1:2)
      }
    },6)
    magic('kerzen','Mitternachtsritual',24,(i,t)=>{
      for(let k=0;k<2;k++){
        const x=k?cx+13:cx-14,y=round(1.5+sin(3*t+k))
        line(x-1,4,x+1,4);line(x,4,x+sin(t*2+k),y)
        stamp(x-2,5,['#####','#.###','#####','#####','#####'])
        line(x-4,10,x+4,10)
      }
      const y=round(2+cos(t))
      sprite(cx-5,y,miniHat)
      for(let j=0;j<4;j++)spark(cx-6+j*4,9-i%4%2,1+round(cos(t+j)))
    },6)
  }
})()
