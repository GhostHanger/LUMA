// Miniature kitchens, snacks and drinks for monochrome badges.
(() => {
  globalThis.drawFood=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {round,floor,sin,cos,max,min,abs,PI}=Math
    const food=(id,title,draw,n=24)=>loop('food-'+id,title,7,n,draw,'Food & Drinks')
    const steam=(x,y,t)=>{
      for(let k=0;k<3;k++) for(let j=0;j<4;j++) {
        const d=(j+t*4/PI)%4
        dot(x+4*k+sin(t*2+d+k),y-d)
      }
    }
    const twinkle=i=>{
      for(const [x,y,j] of [[4,3,1],[9,8,7],[w-5,7,5],[w-10,2,9]])
        spark(x,y,[0,1,1,2,2,2,1,1,1,0,0,0][(i+j)%12])
    }
    food('burger','Burgerstapel',(i,t)=>{
      const lift=.5-.5*cos(t)
      sprite(cx-10,h-9-round(2*lift),['.....##########','..###.###.####.###','.######.####.######','####################'])
      sprite(cx-11,h-5-round(lift),['.###..###..###..###','###.###..###..###..###'])
      sprite(cx-10,h-3,['.##################','..#..............#','...##############'])
      for(const s of [-1,1]){
        const x=cx+16*s
        for(let k=-2;k<=2;k++)line(x+k,6,x+2*k,3+sin(t*2+k+s))
        sprite(x-3,6,['#######','.##..##','.#####','..###'])
      }
    })
    food('ramen','Ramenbar',(_,t)=>{
      const y=round(1+cos(t))
      sprite(cx-12,h-5,['########################','.#....................#','..###.###.###.###.####','....################','........########'])
      for(let k=0;k<3;k++)for(let j=y;j<h-5;j++)dot(cx-4+3*k+sin(j*1.6+t*2+k),j)
      line(cx-6,y+1,cx+15,y);line(cx-6,y+2,cx+16,y+3)
      steam(cx-17,5,t)
    })
    const rolls=[
      ['.#######','#########','.###.###','..##.##'],
      ['..#####','.##...##','##..#..##','.##...##','..#####']
    ]
    food('sushi','Sushiband',(i,t)=>{
      // One pixel of belt travel per frame. A pair of chopsticks takes
      // the nigiri as it reaches the centre of the belt.
      for(let j=-2;j<3;j++){
        const plate=cx+12-i+24*j
        for(let k=0;k<2;k++){
          const x=plate+k*12
          const lift=k||j?0:round(3*(.5-.5*cos(t)))
          const u=x+(lift?round(1-cos(t)):0)
          sprite(u-4,8-rolls[k].length-lift,rolls[k])
          line(x-5,8,x+4,8);line(x-3,9,x+2,9)
          if(!k&&lift){
            line(u-2,4-lift,u+7,0);line(u+2,4-lift,u+11,0)
          }
        }
      }
      for(let j=0;j<w;j++)if((j+i)%12<7)dot(j,h-1)
    })
    food('cocktail','Cocktailstunde',(i,t)=>{
      const x=cx-7
      line(x-7,2,x+7,2)
      for(let s of [-1,1])line(x+7*s,2,x,7)
      line(x,7,x,10);line(x-4,10,x+4,10)
      for(let y=0;y<round(1.5-1.5*cos(t));y++)line(x-y,6-y,x+y,6-y)
      const lift=round(2+2*cos(t))
      sprite(x+9,lift,['......#####','..##########','###..#######','###..######','...######'])
      if(i>2&&i<15){
        const q=(i-2)/13
        for(let j=0;j<7;j++){
          dot(x+8-j,lift+2-(1-q)*4*abs(sin(PI*j/6))+j*(1-lift)/6)
        }
      }
      for(let j=0;j<3;j++){
        const q=(i+j*8)%24/24
        dot(x+4+q*7,8-3*sin(q*PI))
      }
      line(x-6,0,x-3,4)
      sprite(x-10,0,['.##','#.#','.##'])
      spark(w-4,8,1+round(.6+.6*sin(2*t)))
    })
    food('eis','Eis am Stiel',(i,t)=>{
      const x=cx-5+round(2*sin(t))
      sprite(x,0,['..######','.########','##.#######','##.#######','##.#######','##########','##########','.########','....##','....##','....##'])
      // Follow each bite with a tiny shower of chocolate flakes.
      for(let j=0;j<2;j++){
        const q=round(2.5*max(0,sin(t-j*.55)))
        for(let u=0;u<=q;u++)for(let v=0;v<=q;v++)
          if(u*u+v*v<=q*q)dot(x+9-u,j*3+v,0)
        const age=i-3-j*3
        if(age>=0&&age<11)for(let k=0;k<4;k++)
          dot(x+10+age*(1+k*.2),j*3+k+age*age/13)
        const d=(i+12*j)%24
        line(x+1+7*j,7,x+1+7*j,7+min(2,floor(d/5)))
        if(d>11)dot(x+1+7*j,8+(d-11)**2/12)
      }
      twinkle(i)
    })
    food('popcorn','Popcornkino',(i,t)=>{
      sprite(cx-9,5,['##################','.##.##.##.##.##.#','.##.##.##.##.##.#','..#.##.##.##.##','..#.##.##.##.##','...############'])
      for(let k=0;k<8;k++){
        const q=(i+7*k)%24/24
        sprite(cx-8+2*k+round(sin(t+k)),3-round(2.8*max(0,sin(t+k*3))),['.#','###'])
        if(k<4)sprite(cx+(k%2?1:-1)*round(8+12*q),round(4+15*q*q-16*q),['.#','###','##'])
      }
    })
    food('toaster','Toastflug',(_,t)=>{
      for(let k=0;k<2;k++){
        const y=4-round(4*max(0,cos(t*2+k*2)))
        for(let j=y;j<5;j++) {
          const x=cx-9+k*10
          if(j===y)line(x+1,j,x+6,j)
          else {dot(x,j);dot(x+7,j)}
        }
      }
      sprite(cx-12,5,['########################','#......................#','#..##############...##.#','#......................#','########################','..##................##'])
      const y=round(7+1.5*cos(t*2))
      line(cx+12,y,cx+15,y);line(cx+15,y-1,cx+15,y+1)
      for(const s of [-1,1])spark(cx+s*16,2+round(sin(t+s)),1+round(.6+.6*cos(t*2+s)))
    })
    food('pfanne','Spiegelei',(_,t)=>{
      const q=.5-.5*cos(t*2),y=4-round(4*q)
      sprite(cx-13,7,['######################','.####################','...################','......##########'])
      line(cx+8,7,cx+19,5+sin(t*2));line(cx+12,7,cx+19,6+sin(t*2))
      sprite(cx-10+round(2*sin(t*2)),y,['......#####','..#####...#####','######..#..#####','.######...####','....########'])
      for(let k=0;k<4;k++)dot(cx-15+k,round(6-q*(k+3)))
    })
    food('kirschen','Kirschenpaar',(i,t)=>{
      const x=cx+round(2*sin(t))
      sprite(x,0,['..#####','#####'])
      for(const s of [-1,1]){
        const a=cx+s*6+round(2*sin(t+.6))
        line(x,1,a,6)
        sprite(a-4,5,['.###.###','##.######','#.#######','#########','.#######','..#####'])
      }
      twinkle(i)
    })
    food('bier','Schaumkrone',(i,t)=>{
      const x=cx-8
      sprite(x,2,['##############','#............#####','#............#...#','#............#...#','#............#...#','#............#####','#............#','##############','##############'])
      for(let k=0;k<6;k++)sprite(x+k*2,round(.6+.6*sin(t*2+k)),['.##','####','###'])
      for(let k=0;k<8;k++)dot(x+2+(k*7)%10,8-floor((i+k*5)%12/3))
      for(let k=0;k<4;k++){
        const p=(i+k*6)%24/24
        sprite(x-5+sin(t+k),10-round(13*p),['.#','#.#','.#'])
      }
    })
    food('melone','Wassermelone',(i,t)=>{
      const lift=round(2-2*cos(t))
      for(let j=0;j<8;j++){
        const r=round(12*cos(j*PI/16))
        line(cx-r,1+j,cx+r,1+j)
        if(j===5||j===6)for(let k=-r+2;k<=r-2;k++)dot(cx+k,1+j,0)
      }
      for(const [x,y] of [[-8,2],[-4,3],[0,2],[4,3],[8,2]])dot(cx+x,y,0)
      for(let k=-lift;k<=lift;k++)for(let j=0;j<lift-abs(k)/2;j++)dot(cx+k,1+j,0)
      for(const s of [-1,1])for(let j=0;j<4;j++){
        const d=(i+24-3*j)%24/17
        if(d<1){
          const x=cx+s*(5+d*(15+j)),y=2+7*d*d-2*sin(d*PI)
          line(x,y,x+s,y+d)
        }
      }
    })
    food('brezel','Salzbrezel',(i,t)=>{
      const y=round(1+sin(t))
      sprite(cx-12,y,['..######........######','.#########....#########','###.....###..###.....###','##.......######.......##','##.......######.......##','###....###....###....###','.########......########','...##################','.......##########'])
      for(let k=0;k<11;k++)dot(2+(k*13)%(w-4),round((i*2+k*7)%24/2))
    })
    food('boba','Bubble Tea',(i,t)=>{
      const x=cx-6
      line(x+7,4,x+10+2*sin(t),0);line(x+10+2*sin(t),0,x+14+2*sin(t),0)
      sprite(x-2,2,['#################','..#...........#','..#...........#','...#.........#','...#.........#','...#.........#','....#.......#','....#.......#','....#########'])
      for(let k=0;k<7;k++)dot(x+3+k,round(4.5+.6*sin(t*2+k*.5)))
      for(let k=0;k<5;k++)dot(x+4+(k*3)%5,9-round((i+k*4)%24/7))
      for(const s of [-1,1])for(let k=0;k<3;k++){
        const j=(i+k*8)%24
        sprite(cx+s*(11+k*3+sin(t+k)),10-floor(j*.58),['.#','#.#','.#'])
      }
    })
    food('karotte','Möhrenernte',(_,t)=>{
      for(let k=0;k<3;k++){
        const x=cx+(k-1)*13, y=round(2.5+2.5*cos(t+k*2*PI/3))
        const rows=['#..#..#','.#####','..###','#######','##..###','.#####','.##..#','..###','...#']
        sprite(x-3,y,rows.slice(0,h-2-y))
      }
      line(1,h-2,w-2,h-2)
      for(let k=0;k<w;k+=4)dot(k,h-1)
    })
    food('mixer','Fruchtmix',(i,t)=>{
      const x=cx-8+round(sin(4*t))
      sprite(x,0,['################','.#............#','.#............#####','.#............#...#','..#..........#....#','..#..........#####','...#........#','....########','....########','...###...####','..############'])
      for(let k=0;k<6;k++){
        const a=t*3+PI*k/3
        sprite(x+7+round(4*cos(a)),3+round((k%2+1)*sin(a)),['##','#'])
      }
      dot(x+6+i%3,9)
      for(const s of [-1,1])for(let k=0;k<3;k++)line(cx+13*s,5,cx+(16+k)*s,2+k*3+sin(t*3))
    })
    food('pfannkuchen','Ahornsirup',(i,t)=>{
      for(let j=0;j<3;j++)sprite(cx-11+j%2,5+j*2,['.###################','##.................##'])
      sprite(cx-4,3,['.######','########'])
      const x=cx-8+round(5*sin(t))
      line(x+3,0,x,2);line(x,2,x,5)
      for(let k=0;k<3;k++){
        const y=round(6+((i+k*7)%24)*.22)
        line(cx+4+k*2,5,cx+4+k*2,y)
      }
      line(cx-16,10,cx+16,10)
      steam(cx+7,4,t)
    })
  }
})()
