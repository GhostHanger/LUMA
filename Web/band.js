// Silent, original instrument animations. No audio or song data.
(() => {
  globalThis.drawBand=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {round,floor,sin,cos,min,max,abs,PI}=Math
    const music=(id,name,draw,n=24)=>loop('musik-'+id,name,7,n,draw,'Musik')
    const echo=(x,y,s,t)=>{
      for(let j=0;j<3;j++){
        const d=(j+t/PI)%3
        if(d>2.65)continue
        const a=x+s*round(d*3),r=1+round(d)
        line(a,y-r,a+s,y);line(a+s,y,a,y+r)
      }
    }
    const glint=(i,x,y)=>spark(x,y,[0,1,1,2,2,2,1,1,1,0,0,0][i%12])
    music('gitarre','Gitarrensolo',(i,t)=>{
      const x=cx-19
      sprite(x,1,['...#####','..#######..####','.###############','###.######...###','###.#####.....##','###.######...###','.###############','..#######..####','...#####'])
      const y=round(3+2*sin(t))
      for(let k=0;k<2;k++)line(x+15,4+k,x+31,y+k)
      sprite(x+31,y-1,['.##.##','########','########','.##.##'])
      for(let k=0;k<3;k++) dot(x+19+4*k,round(4+(y-4)*(4+4*k)/16),0)
      line(x+6,5,x+12,5+sin(4*t))
      glint(i,cx+6,1);glint(i+5,cx+11,8)
    })
    music('drums','Schlagzeug',(_,t)=>{
      sprite(cx-6,4,['...#######','.###.....###','##.........##','##...###...##','##.........##','.###.....###','...#######'])
      for(const s of [-1,1]){
        const x=cx+s*11, y=round(2+.7*sin(2*t+s))
        sprite(x-4,5,['########','#.####.#','#.####.#','########','..#..#'])
        line(cx+16*s,y,cx+16*s,10)
        line(cx+20*s,y-1,cx+12*s,y)
        line(cx+s*3,0,x,2+round(2*cos(t*3+s*PI/2)))
        dot(x+1,2+round(2*cos(t*3+s*PI/2)))
      }
    })
    music('piano','Klavierlauf',(i,t)=>{
      const x=cx-20, k=floor(10*i/24)
      line(x,0,x+40,0)
      for(let j=0;j<10;j++){
        const pressed=(k+j)%10===0||j===round(4+3*sin(t))
        const b=pressed?h-3:h-1
        line(x+4*j,1,x+4*j,b)
        line(x+4*j,b,x+4*j+4,b)
        if(pressed)for(let y=2;y<b;y++)line(x+4*j+1,y,x+4*j+3,y)
        if(![2,6,9].includes(j))sprite(x+4*j+3,1,['###','###','###','###','###'])
      }
      line(x+40,1,x+40,h-1)
    })
    music('band','Liveband',(_,t)=>{
      for(let k=0;k<3;k++){
        const x=cx+(k-1)*14,y=round(1+sin(2*t+k*2))
        sprite(x-2,y,['.###','#####','.###'])
        line(x,y+3,x,7)
        for(const s of [-1,1])line(x,7,x+3*s,10)
        if(k===1){
          line(x,y+3,x-4,3+3*cos(t*2))
          line(x,y+3,x+4,y+2)
          line(x+4,3,x+4,10);sprite(x+3,2,['##','##'])
        } else {
          line(x,4+y,x+4,6);line(x,4+y,x-3,6)
          sprite(x-5,6,['.###','#####','.###'])
          line(x-1,7,x+6,4+sin(t*2+k))
        }
      }
    })
    music('akkordeon','Akkordeon',(i,t)=>{
      const n=7+4*sin(t),d=round(n)
      // Let the folds open out from the centre instead of swapping every
      // lit and unlit column when either end shifts by one pixel.
      for(let j=-3;j<=3;j++){
        const x=cx+round(n*j/3)
        line(x,2,x,8)
      }
      for(const y of [2,8])line(cx-d,y,cx+d,y)
      sprite(cx-d-7,1,['######','#.##.#','######','#.##.#','######','#.##.#','######','#.##.#','######'])
      sprite(cx+d+2,1,['######','##...#','####.#','##...#','######','##...#','####.#','##...#','######'])
      const key=2+2*floor(i/3)%8
      line(cx+d+4,key,cx+d+6,key)
      glint(i,cx-d-4,0)
    })
    music('trompete','Trompetenruf',(i,t)=>{
      const x=cx-18
      line(x,4,x+21,4);line(x,3,x,5)
      sprite(x+4,5,['.##############','##............##','##............##','.##############'])
      for(let k=0;k<3;k++){
        const y=round(1+sin((2+k%2)*t+k*2))
        line(x+8+k*3,y,x+8+k*3,7)
        line(x+7+k*3,y,x+9+k*3,y)
      }
      sprite(x+19,1,['.......##','......###','....#####','#########','#########','.....####','.......##'])
      echo(cx+12,5,1,t)
    })
    music('posaune','Zugposaune',(_,t)=>{
      const d=round(6+6*sin(t))
      sprite(2,2,['..################','##','##','##','##','..#########'])
      line(10,6,28+d,6);line(10,9,28+d,9)
      line(29+d,7,29+d,8);line(17+d,6,17+d,9)
      sprite(17,0,['......##','....####','########','....####','......##'])
      for(let j=0;j<3;j++){
        const x=27+((t/PI*8+5*j)%16)
        line(x,0,x+1,2);line(x+1,2,x,4)
      }
    })
    music('geige','Geigenbogen',(_,t)=>{
      sprite(cx-16,2,['..####....###','.######..#####','################','##.####..#######','################','.######..#####','..####....###'])
      line(cx-4,5,cx+14,5)
      sprite(cx+13,3,['.#..#','#######','######','#######','.#..#'])
      const a=round(4*sin(t)),b=round(cos(t))
      line(cx-10+a,1+b,cx+3+a,9+b)
      line(cx-11+a,1+b,cx-7+a,1+b)
      for(let k=0;k<3;k++)dot(cx-8+k*2,5,0)
      for(const s of [-1,1]){
        const x=cx+8+round(4*sin(2*t+s)),y=s>0?7:0
        sprite(x,y,['..##','..#','###','.##'])
      }
    })
    music('harfe','Harfenklang',(i,t)=>{
      const x=cx-11
      sprite(x,0,['..#####','#########.........###','##.....###############'])
      line(x,2,x+10,10);line(x+1,2,x+11,10)
      line(x+21,2,x+21,10);line(x+20,2,x+20,10)
      line(x+8,10,x+23,10)
      for(let k=0;k<8;k++){
        const u=x+5+2*k,v=round(min(10,6+k*1.6))
        for(let j=2;j<v;j++)dot(u+(i%8===k&&j>3&&j<v-1?1:0),j)
      }
      for(const s of [-1,1])glint(i+(s+1)*3,cx+s*16,5+round(2*sin(t+s)))
    })
    music('xylophon','Xylophon',(_,t)=>{
      for(let k=0;k<9;k++){
        const x=cx-17+k*4,top=3+floor(k/3)
        for(let j=top;j<=10;j++)line(x,j,x+2,j)
        dot(x+1,top+1,0)
        dot(x+1,9,0)
      }
      for(const s of [-1,1]){
        const x=cx+s*(8+round(6*sin(t*2+s)))
        const y=1+round(1+cos(3*t+s))
        line(cx+s*19,0,x,y);sprite(x-1,y-1,['.#','###','.#'])
      }
    })
    music('dirigent','Dirigent',(_,t)=>{
      sprite(cx-7,0,['.....#####','....#######','....#.#.#.#','.....#####','......###','...###...###','..####.#.####','..####...####','..####.#.####','..####...####','..###########'])
      for(const s of [-1,1]){
        const x=cx+s*(11+round(2*sin(t*2+s))),y=5+round(3*cos(t*2+s))
        line(cx+s*5,6,x,y);line(cx+s*5,7,x,y+1)
        if(s===1)line(x,y,cx+18,y-3+2*sin(t*3))
        else sprite(x-2,y-2,['.#.#','####','.###'])
      }
    })
    music('gong','Gongschlag',(i,t)=>{
      const x=cx+round(1.3*sin(4*t)*max(0,sin(t)))
      line(cx-14,0,cx+14,0)
      for(const s of [-1,1]){
        line(cx+s*12,0,cx+s*12,10)
        line(cx+s*10,10,cx+s*14,10)
        line(cx+s*6,0,x+s*4,2)
      }
      sprite(x-8,2,['....#########','..##.........##','.##....###....##','##....#####....##','##....#####....##','.##....###....##','..##.........##','....#########'])
      const d=round(6+3*cos(t))
      line(x-d,6,x-19,9)
      sprite(x-d-2,4,['.###','#####','#####','.###'])
      if(i>10&&i<19)echo(cx+14,5,1,t)
    })
    music('kassette','Mixtape',(i,t)=>{
      sprite(cx-14,0,['.###########################','#...........................#','#..#######################..#','#.#.......................#.#','#.#.......................#.#','#.#.......................#.#','#..#######################..#','#...........................#','#.....#################.....#','#.##.##....##...##....##.##.#','#############################'])
      for(const s of [-1,1]){
        const x=cx+7*s
        for(let k=0;k<3;k++){
          const a=t+2*PI*k/3
          line(x+cos(a),4+sin(a),x+3*cos(a),4+sin(a))
        }
        // Level meters on either side of the spinning spools.
        for(let j=0;j<2;j++){
          const height=round(5+3*sin(3*t+s+j)+2*cos(2*t+3*j))
          const u=cx+s*(17+j*3)
          for(let k=0;k<height;k++)if(k%3!==2)line(u,10-k,u+s,10-k)
          dot(u,9-height)
        }
      }
      const x=cx+round(3*cos(t))
      line(x-1,4,x+1,4)
    })
    music('triangel','Triangel',(_,t)=>{
      const x=cx-4+round(sin(t))
      line(x,0,x-11,10);line(x-11,10,x+11,10);line(x+11,10,x+3,3)
      line(x+17,3,x+3+3*cos(3*t),7)
      sprite(x+15,2,['.####','#####','.###'])
      echo(x-14,5,-1,t)
    })
    music('panfloete','Panflöte',(i,t)=>{
      for(let k=0;k<9;k++){
        const x=cx-13+k*3,b=10-floor(k*.75)
        line(x,1,x,b);line(x+1,1,x+1,b)
        dot(x+1,2,0)
      }
      line(cx-14,4,cx+14,4)
      echo(cx-15,5,-1,t);echo(cx+15,5,1,t)
      const active=round(4+4*cos(t))
      line(cx-13+active*3,0,cx-12+active*3,0)
    })
    music('maracas','Maracas',(_,t)=>{
      for(const s of [-1,1]){
        const x=cx+s*(9+round(3*sin(t*3+s))),y=round(1+cos(t*2+s))
        sprite(x-5,y,['..######','.########','##..##..##','##########','##..##..##','.########','...####'])
        line(x,y+6,cx+s*4,10);line(x+s,y+6,cx+s*5,10)
        for(let j=0;j<3;j++)line(x+s*7,y+3,x+s*9,y+1+2*j)
      }
    })
  }
})()
