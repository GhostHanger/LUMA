// A winter collection with snow, clockwork toys and festive lights.
(() => {
  globalThis.drawHolidays=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {round,floor,sin,cos,min,max,abs,PI}=Math
    const xmas=(id,title,draw,n=24)=>loop('xmas-'+id,title,6,n,draw,'Weihnachten')
    const snow=(i,margin=11)=>{
      for(let j=0;j<20;j++){
        const d=(i+5*j)%12
        const x=(j*17+round(d*.33))%w
        if(abs(x-cx)>margin)dot(x,d)
      }
    }
    const pine=(x,y,n)=>{
      for(let j=0;j<n;j++){
        const r=floor(.7*j)-(j%3===0&&j>0?1:0)
        line(x-r,y+j,x+r,y+j)
      }
      dot(x,y+n)
    }
    xmas('baum','Lichterbaum',(i,t)=>{
      const x=cx
      sprite(x-10,1,['..........#','........#####','......#########','.......#######','.....###########','...###############','.....###########','..#################','#####################','.........###'])
      for(let j=0;j<10;j++){
        const y=4+floor(j/3)*2
        dot(x+(j%3-1)*floor(y*.75)+round(sin(j)),min(y,9),Number((i+j*5)%12<4))
      }
      spark(cx,1,1+round(.6+.6*sin(2*t)))
      for(const s of [-1,1]){
        const a=t+s*1.1,y=h-5-round(4*max(0,sin(a))**2)
        sprite(cx+s*15-3,y,['.#..#','######','##.###','##.###','######'])
        if(y<h-6)line(cx+s*15-1,h-1,cx+s*15+1,h-1)
      }
      snow(i)
    })
    xmas('schlitten','Rentierschlitten',(i,t)=>{
      for(let k=0;k<8;k++)dot((w+13*k-round(i*w/24))%w,k%2?10:1)
      const y=round(.6+.6*sin(t))
      sprite(1,y,['......###','.....#####','......###','##..######','############..#','.#############','...#......#','..###########'])
      line(15,y+5,23,5)
      for(let k=0;k<2;k++){
        const x=18+12*k,y=2+round(sin(t*2+k*2))
        sprite(x,y-1,['......#.#','.......##','.......####','#.....###','.#######','.######'])
        for(const a of [2,6])line(x+a,y+4,x+a+2*cos(t*3+k+a),y+6)
        if(k===1) spark(x+11,y+1,1+Number(i%12<4))
      }
    })
    xmas('geschenk','Bescherung',(i,t)=>{
      const lift=round(4*(.5-.5*cos(t)))
      sprite(cx-9,7,['########.#########','##.....#.#......##','##.....#.#......##','########.#########'])
      sprite(cx-11,4-lift,['.....###....###','......########','##########..##########'])
      for(let k=0;k<8;k++){
        const x=cx+round((k-3.5)*(3+lift*.6)),y=round(8-lift*(.9+.9*sin(k*2)))
        if(abs(x-cx)>10||y<7&&y>6-lift)spark(x,y,1+Number((k+i)%8<3))
      }
    })
    xmas('schneemann','Schneemann',(i,t)=>{
      sprite(cx-6,0,['....#####','..#########','...#######','...##.#.##','...#######','....#####','..#########','.#####.#####','.###########','..####.####','...#######'])
      line(cx-4,4,cx-7,4)
      line(cx-5,7,cx-11,4+2*sin(t))
      line(cx+5,7,cx+11,3+2*cos(t))
      for(let j=0;j<7;j++)dot(cx+4+j,5+sin(t*2-j*.6))
      snow(i)
    })
    xmas('kamin','Nikolaus im Kamin',(i,t)=>{
      const top=round(3+3*cos(t))
      const face=['...########','..###########','##.###########','#..##.#####.##','....###...###','....#########','......#####']
      sprite(cx-9,top,face.slice(0,7-top))
      sprite(cx-11,7,['######################','..####..#####..#####','..##..#####..####..#','..####..#####..#####'])
      snow(i)
    })
    xmas('kugeln','Christbaumkugeln',(i,t)=>{
      for(let k=0;k<3;k++){
        const anchor=cx+(k-1)*14,x=anchor+round(3*sin(t+k)),y=k===1?4:2
        line(anchor,0,x,y)
        sprite(x-4,y,['..#####','.##.####','##.######','#########','#########','.#######','..#####'])
        for(let j=-3;j<=3;j++)dot(x+j,y+4+round(.65*cos(j*1.6+t+k)),0)
        if((i+k*6)%24<8)spark(x+3,y+1,2)
      }
    })
    xmas('strumpf','Nikolausstiefel',(i,t)=>{
      snow(i,11)
      const y=round(1+cos(t))
      sprite(cx-7,y,['..##...###','..######.#','..##.###.#'])
      sprite(cx-7,2,['##########','##########','.########','.##..####','.########','.###########','.#########..###','..########..###','....##########'])
      for(let j=0;j<3;j++)dot(cx+3+j,y,0)
      for(let k=0;k<4;k++){
        const p=(i+k*6)%24/24,s=k%2?-1:1
        const x=cx+s*(8+12*p),v=round(6-19*p+20*p*p)
        if(k%2)spark(x,v,p<.75?2:1)
        else sprite(x-2,v-2,['.#.#','..#','#####','##.##','##.##'])
      }
    })
    xmas('lebkuchen','Lebkuchenmann',(i,t)=>{
      const x=cx+round(2*sin(t))
      sprite(x-4,0,['..#####','.#######','.##.#.##','.###.###','..#####','..#####','..##.##','..#####','..##.##','.###.###','###...###'])
      for(const s of [-1,1]){
        const y=6+round(2.5*sin(2*t+s))
        line(x+s*2,5,x+s*8,y)
        line(x+s*2,6,x+s*8,y+1)
        dot(x+s*6,y,0)
      }
      snow(i,12)
    })
    xmas('glocken','Festglocken',(_,t)=>{
      for(const s of [-1,1]){
        const swing=round(2*cos(t*2+s)),x=cx+s*9
        line(cx,0,x,2)
        const bell=['...###','..#####','.#######','.##.####','###.#####','#########']
        for(let j=0;j<6;j++)sprite(x-4+round(swing*j/5),2+j,[bell[j]])
        line(x+swing-6,8,x+swing+6,8)
        sprite(x-1+round(3*sin(t*2+s)),9,['###','.#'])
        line(cx+s*17,4,cx+s*20,3+cos(t*2))
      }
      sprite(cx-3,0,['##...##','#######','##...##'])
    })
    xmas('advent','Vier Kerzen',(i,t)=>{
      // A spark travels along the wreath, lighting the wicks one by one.
      const k=(i+11)%24
      for(let j=0;j<4;j++){
        const x=cx-13+9*j,y=h-6+j%2
        sprite(x-2,y,['#####','#.###','#.###','#####'])
        line(x,y-2,x,y)
        const age=k-4*j
        if(age>=0&&k<20+j){
          const dx=round(sin(t*3+j))
          line(x,y-2,x+dx,y-4)
          dot(x+1,y-3);dot(x-1,y-3)
          if(age<3)for(const s of [-1,1])dot(x+s*3,y-3-age)
        }else if(k>=20+j){
          const d=k-20-j
          dot(x+d,y-2-d);dot(x+d+1,y-3-d)
        }
      }
      if(k<14)spark(cx-13+k*2.25,2-round(1.5*abs(sin(k*PI/4))),2)
      for(let x=1;x<w-1;x++){
        dot(x,h-2)
        if(x%4<2)dot(x,h-1)
        if(x%4===0)dot(x,h-3)
      }
      for(const s of [-1,1])spark(cx+s*19,4+2*sin(2*t+s),1+round(.6+.6*cos(2*t+s)))
    })
    xmas('nussknacker','Nussknacker',(i,t)=>{
      sprite(cx-7,0,['..###########','..#####.#####','..###########','.#############','..##..###..##','..###########','.####.....####','##...#####...##'])
      const y=round(9+cos(t*2))
      for(let j=8;j<=10;j++){
        line(cx-6,j,cx-4,j);line(cx+4,j,cx+6,j)
        if(j>=y)line(cx-3,j,cx+3,j)
      }
      for(let k=-2;k<=2;k+=2)dot(cx+k,7,0)
      for(const s of [-1,1]) {
        const x=cx+12*s,y=round(2+sin(t*2+s))
        line(x,10,x,y)
        sprite(x-1,y-1,['.#','###','###'])
        line(cx+7*s,10,x,8)
      }
      snow(i,16)
    })
    xmas('weg','Zum Nordpol',(i,t)=>{
      const x=cx-2
      sprite(x-8,0,['################','##.##########.####','##.##########.######','##.##########.####','################'])
      for(let j=0;j<3;j++) {
        const a=x-4+j*5+round(1.5*sin(t))
        dot(a,1,0);dot(a+1,2,0);dot(a,3,0)
      }
      for(let j=5;j<11;j++)line(x+j%2,j,x+2+j%2,j)
      pine(5,3,7);pine(w-6,4,6)
      snow(i,11)
    })
    xmas('schneekugel','Schneekugel',(i,t)=>{
      sprite(cx-12,0,['.......###########','....###...........###','..##.................##','.#.....................#','#.......................#','#.......................#','.#.....................#','..##.................##','....#################','...##...............##','..#####################'])
      pine(cx-3,2,5);pine(cx+3,4,3)
      for(let k=0;k<11;k++){
        const x=round((k*11)%16-8+2*sin(t+k)),y=1+(i+k*5)%8
        if(y>1||abs(x)<7)dot(cx+x,y)
      }
      for(const s of [-1,1])spark(cx+s*17,4+round(sin(t+s)),1+Number(sin(t*2)>0))
    })
    xmas('zucker','Zuckerstangen',(i,t)=>{
      for(const s of [-1,1]){
        const x=cx+s*(5+round(sin(t)))
        for(let k=0;k<7;k++){
          dot(x+s*k,0)
          dot(x+s*k,1)
          if((i+k)%5===0)dot(x+s*k,1,0)
        }
        line(x+6*s,1,x+6*s,4);line(x+7*s,1,x+7*s,4)
        for(let k=0;k<10;k++){
          const a=x-s*round(1.3*k)
          line(a-1,1+k,a+1,1+k)
          dot(a+s*((k+floor(i/2))%4-2),k+1,0)
        }
      }
      snow(i,14)
    })
    const digits=['###/..#/###/#../###','###/..#/.##/..#/###','#.#/#.#/###/..#/..#']
    xmas('kalender','Adventskalender',(i,t)=>{
      sprite(cx-10,0,['...##..........##','#####################','#...................#','#...................#','#...................#','#...................#','#...................#','#...................#','#...................#','#...................#','#####################'])
      sprite(cx-5,4,digits[0].split('/'))
      const k=floor(i/8),fold=(i%8===7||i%8===0)
      sprite(cx+2,fold?5:4,digits[k].split('/').slice(fold?1:0))
      if(fold)line(cx-1,4,cx+8,4)
      snow(i)
    })
    xmas('hoho','Ho Ho Ho',(i,t)=>{
      for(let k=0;k<3;k++){
        const y=3+round(sin(t*2+k*PI*2/3))
        sprite(cx-20+k*14,y,['#...#..###','#...#.#...#','#...#.#...#','#####.#...#','#...#.#...#','#...#.#...#','#...#..###'])
      }
      for(let j=0;j<8;j++)dot(round(j*w/8+i*w/24)%w,0)
    })
  }
})()
