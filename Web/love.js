// Small romantic vignettes drawn on the native LED grid.
(() => {
  globalThis.drawLove=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {round,floor,sin,cos,max,min,abs,PI}=Math
    const love=(id,title,draw)=>loop('love-'+id,title,6,24,draw,'Liebe')
    const tiny=['.#.#','#####','.###','..#']
    const heart=['.##.##','#######','#######','.#####','..###','...#']
    const clear=(x,y,r)=>r.forEach((s,j)=>{for(let k=0;k<s.length;k++)if(s[k]==='#')dot(x+k,y+j,0)})
    const glints=i=>{
      for(const [x,y,j] of [[4,3,7],[9,7,5],[w-5,6,2],[w-10,2,9]])
        spark(x,y,[0,1,1,2,2,2,1,1,1,0,0,0][(i+j)%12])
    }
    const mirror=(s,x,y,rows)=>{
      rows.forEach((row,j)=>{for(let k=0;k<row.length;k++)if(row[k]==='#')dot(cx+s*(x+k),y+j)})
    }
    love('brief','Liebespost',(i,t)=>{
      const y=round(1+sin(t))
      sprite(cx-10,h-6,['#####################','##.................##','#.####.........####.#','#.....###...###.....#','#........###........#','#####################'])
      const q=round(3+3*cos(t))
      for(let j=0;j<min(4,h-6-q);j++)sprite(cx-2,j+q,[tiny[j]])
      for(const s of [-1,1])line(cx+10*s,h-6,cx+3*s,h-6-round((1-cos(t))*1.6))
      for(let j=0;j<3;j++){
        const u=cx-12-(i+2*j)%6,v=3+y+2*j
        line(u,v,u-4,v)
      }
      sprite(cx+14+round(2*sin(t)),cy-2+round(2*cos(t)),tiny)
    })
    love('amor','Amors Pfeil',(_,t)=>{
      sprite(cx-9,0,['..#####.....#####','.##...##...##...##','##.....##.##.....##','#.......###.......#','#.................#','.##.............##','...##.........##','.....##.....##','.......##.##','........###','.........#'])
      const tip=round(-2+(w+27)*t/(2*PI))
      line(tip-21,4,tip,4)
      for(const s of [-1,1]){
        line(tip,4,tip-3,4+s*2)
        for(let j=0;j<3;j++)line(tip-15-j*2,4,tip-18-j*2,4+2*s)
      }
    })
    love('kuss','Luftkuss',(i,t)=>{
      const x=3+round(1.5*sin(t*2))
      sprite(x,2,['....####..####','..##############','##################','.##............##','..##############','....##########','......######'])
      for(let k=0;k<2;k++){
        const q=(i+12*k)%24/24
        sprite(22+round(q*(w-20)),5-round(4*sin(q*PI)),q<.45?tiny:heart)
      }
    })
    love('rose','Eine Rose für dich',(i,t)=>{
      const x=cx+round(2*sin(t)),y=round(1+cos(t))
      line(cx,10,x,5+y)
      sprite(cx-6,7,['####','.####','...###'])
      sprite(cx+1,6,['...####','.#####','###'])
      sprite(x-6,y,['..#########','###.#####.###','##.##...##.##','###..###..###','.####...####','...#######','.....###'].slice(0,7-y))
      const q=i%24/24
      sprite(x+6+round(q*9),2+round(q*q*9),q<.5?['.##','##']:['##','.#'])
      glints(i)
    })
    love('schwaene','Schwanensee',(_,t)=>{
      const gap=round(1+cos(t)),y=round(.6+.6*sin(t))
      for(const s of [-1,1]){
        mirror(s,gap,y,['...###','..#####','###..##','.....##','....##','...##......###','..#############','...###########','.....#######'])
        for(let k=0;k<4;k++)line(cx+s*(2+5*k),10+sin(t*2+k)*.6,cx+s*(5+5*k),10+sin(t*2+k)*.6)
      }
    })
    love('ringe','Trauringe',(i,t)=>{
      const gap=round(6+3*cos(t))
      for(const s of [-1,1]){
        const x=cx+gap*s
        for(let k=0;k<64;k++){
          const a=k*PI/32
          dot(x+7*cos(a),6+4*sin(a));dot(x+6*cos(a),6+3.7*sin(a))
        }
        spark(x+7*cos(t*s),6+4*sin(t*s),2)
      }
      sprite(cx+gap-3,0,['.#####','#######','.#####','..###'])
      glints(i)
    })
    love('schloss','Liebesschloss',(i,t)=>{
      const y=round(1+cos(t))
      sprite(cx-5,y,['..#######','.##.....##','##.......##','##.......##','##.......##'])
      sprite(cx-8,5,['#################','#################','#################','#################','#################','.###############'])
      clear(cx-2,6,tiny)
      const x=2+round(3*sin(t))
      sprite(x,4,['.##','#..#######','.##....#.#'])
      for(let k=0;k<3;k++)spark(w-5-k*3,3+round(2*sin(t+k)),1+Number((i+4*k)%12<5))
    })
    love('voegel','Turteltauben',(i,t)=>{
      const d=round(3+2*cos(t))
      for(const s of [-1,1]){
        mirror(s,d,1,['..####','.######','##.####','..######','..###.###..##','..###..######','...#########','.....#..#'])
        line(cx+s*2,9,cx+s*18,9)
        line(cx+s*13,9,cx+s*16,7+sin(t*2))
      }
      if(i>7&&i<19)sprite(cx-2,round(1+cos(t)),tiny)
    })
    love('botschaft','Liebesbotschaft',(i,t)=>{
      const gap=round(12+4*cos(t))
      sprite(cx-gap-4,2,['########','########','...##','...##','...##','########','########'])
      sprite(cx+gap-4,2,['##....##','##....##','##....##','##....##','##....##','.######','..####'])
      const big=['.####.####','###########','##.########','###########','.#########','..#######','...#####','....###','.....#']
      if(gap>11)sprite(cx-5,1,big)
      else sprite(cx-3,2,heart)
      for(const s of [-1,1])spark(cx+6*s,1+round(.6+.6*sin(t+s)),1+Number((i+4*s+12)%12<4))
    })
    love('regen','Zu zweit im Regen',(i,t)=>{
      for(let k=0;k<20;k++){
        const y=(k*7+i)%12,x=(k*13+2*floor(y/3))%w
        if(abs(x-cx)>11||abs(x-cx)>7&&y>5)line(x,y,x-1,y+1)
      }
      const x=cx+round(sin(t))
      sprite(x-11,0,['.........#####','.....#############','..###################','####.#####.#####.######'])
      line(x,4,x,9)
      for(const s of [-1,1])mirror(s,2,4,['.##','####','.##','.###','#####','#..#','#..#'])
    })
    love('katzen','Kuschelkätzchen',(i,t)=>{
      for(const s of [-1,1]){
        const p=1+round(2+2*cos(t))
        mirror(s,p,0,['#...#','##.##','#####','#.#.#','#####','.###','.####','.#####','######','#######','########'])
        for(let j=0;j<11;j++)dot(cx+s*(7+p+j),9-j*.42+sin(t*2-j*.35))
        if(i>6&&i<19)mirror(s,13,round(2+sin(t*2+2.8)),tiny)
      }
    })
    love('fluegel','Herz mit Flügeln',(_,t)=>{
      const y=round(1+sin(t*2))
      sprite(cx-5,y,['.####.####','###########','##.########','###########','.#########','..#######','...#####','....###','.....#'])
      for(const s of [-1,1])for(let k=0;k<4;k++){
        const x=cx+s*(19-2*k),y1=5+k+round((4-k)*cos(t*2))
        line(cx+s*6,y+2+k,x,y1)
        line(x,y1,x-s*3,y1-1)
      }
    })
    love('wolke','Wolke sieben',(i,t)=>{
      const x=cx-12+round(sin(t)*2),y=round(.5+.5*sin(t*2))
      sprite(x,y,['.........######','.....#############','..###################','.######################','########################','#########################','.#######################','...####################','.....###############'])
      clear(x+9,y+1,['#######','.....##','....##','...##','..##','.##','.##'])
      for(const s of [-1,1])sprite(cx+16*s-2,3+round(3*cos(t+s)),tiny)
    })
    love('orakel','Blütenorakel',(i,t)=>{
      const x=cx-5
      for(let j=0;j<8;j++){
        const a=j*PI/4,p=max(0,min(1,(i-2*j)/7))
        if(i>=16+j){line(x+6*cos(a),cy+4*sin(a),x+8*cos(a),cy+5*sin(a));continue}
        if(p<1) {
          const u=x+6*cos(a)+20*p,v=cy+4*sin(a)+p*p*6-3*p
          line(u,v,u+2*cos(a),v+sin(a));dot(u,v+1)
        }
      }
      sprite(x-2,cy-2,['.###','#####','#####','#####','.###'])
      line(x,8,x+4,10)
      sprite(cx+9,round(2+sin(t)),i>13?heart:tiny)
    })
    love('strand','Date am Meer',(_,t)=>{
      const y=round(6-3*cos(t))
      for(let x=-5;x<=5;x++)for(let j=-4;j<=4;j++)if(x*x+j*j<23&&j+y<7)dot(cx+8+x,y+j)
      for(let k=0;k<9;k++){
        const x=round((w+k*7+3*sin(t+k))%w)
        line(x,7+k%4,x+3,7+k%4)
      }
      for(const s of [-1,1]){
        sprite(9+s*3,2,['.##','####','####','.##','####','####','#####','##..##'])
      }
      for(const s of [-1,1]){
        const x=cx+9*s+round(6*sin(t+s))
        line(x,2,x+s*3,2+round(1.5*sin(3*t+s)))
        line(x,2,x-s*3,2+round(1.5*sin(3*t+s)))
      }
      line(0,8,19,8);line(2,8,2,10);line(17,8,17,10)
    })
    love('jawort','Ja, ich will!',(i,t)=>{
      const y=round(1+cos(t))
      sprite(cx-8,y,['######..#####..##','....##.##...##.##','....##.##...##.##','....##.#######.##','##..##.##...##','##..##.##...##.##','.####..##...##.##'])
      for(const s of [-1,1])sprite(cx+16*s-3,2+round(2*sin(t+s)),heart)
      for(let k=0;k<3;k++)dot(cx-3+k*3,10-(i+k)%2)
    })
  }
})()
