// Savanna silhouettes. A common moving ground keeps the leg cycles in sync.
(() => {
  globalThis.drawWild=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {round,max,sin,cos,PI}=Math
    const wild=(id,name,paint,speed=7)=>loop('wild-'+id,name,speed,24,paint,'Safari')
    const stamp=(x,y,p)=>sprite(x,y,p.split('/'))
    const both=paint=>{for(const s of [-1,1])paint(s)}
    function road(t){
      for(let j=0;j<7;j++){
        const x=(j*7+w*(1-t/(2*PI)))%w
        dot(x,h-1);if(j%2)dot(x+1,h-1)
      }
    }
    function legs(x,y,t,gap,stride){
      for(let j=0;j<4;j++){
        const a=t+j*PI+(j>1?1.4:0),u=x+(j>1?gap:0)
        const k=u+stride*sin(a),v=h-2-max(0,1.6*cos(a))
        line(u,y,u+1.5*sin(a+.7),y+1)
        line(u+1.5*sin(a+.7),y+1,k,v)
        dot(k+1,v)
      }
    }
    function tuft(x,t){
      for(let j=-1;j<=1;j++)line(x,h-1,x+j*2+sin(t),h-4+Math.abs(j))
    }
    wild('elefant','Wasserfontäne',(i,t)=>{
      const x=cx-16,b=h-10
      stamp(x,b,'...........####/....########..####/..#########....#####/.##########....##.###/#.##########..#######/#.################..#/..#############..##/..###.##..##.##/..###.##..##.##/..###.....##.##')
      const tip=4+round(2*sin(t))
      line(x+20,b+3,x+21,b+6);line(x+21,b+6,x+24,b+5);line(x+24,b+5,x+25,tip)
      line(x+1,b+3,x-2,b+6+cos(t*3))
      for(let j=0;j<18;j++){
        const q=(i+j*7)%24/24
        const rise=2.6+1.6*cos(t)+j%3
        dot(x+25+q*(8+j%5),tip-1-rise*sin(q*PI)+q*q*(h-tip))
      }
      const ear=round(2+2*sin(t))
      for(let j=0;j<ear;j++)line(x+11+j,b+2,x+11+j,b+4)
      if(i>9&&i<12)dot(x+17,b+3)
      tuft(2,t)
    },6)
    wild('loewe','Löwenmähne',(i,t)=>{
      stamp(cx-10,0,'....###.#####.###/..#################/..###.........###/####..##...##..####/.###..#.....#..###/####....###....####/.####....#....####/..###.........###/...####.....####/.....#########/........###')
      const y=7+round(cos(t*2))
      if(i===18||i===19)line(cx-3,4,cx+2,4)
      tuft(3,t);tuft(w-4,t+2)
      line(cx-3,6,cx-2,y);line(cx+1,y,cx+2,6);line(cx-2,y,cx+1,y)
      both(s=>{
        for(let j=0;j<2;j++){
          const q=(i+j*6)%12/12
          for(let k=-2;k<=2;k++)dot(cx+s*(12+7*q-k*k/3),5+k*(1+q))
        }
      })
    })
    wild('giraffe','Giraffe',(i,t)=>{
      const x=cx-6+round(3*cos(t))
      stamp(cx-14,h-5,'..##########/.###.###..###/#.###########/..##.#....#.#/..#..#....#.#')
      for(let j=0;j<6;j++){
        const u=round(x+(6-j)*.8+(cx-6-x)*j/6)
        line(u,2+j,u+3,2+j);dot(u+1+j%2,2+j,0)
      }
      stamp(x+4,0,'#.#/######/###.####/..#####')
      line(w-6,1,w-6,h-1);line(w-6,6,w-12,2)
      stamp(w-15,0,'..##########/##############/.#######.###')
      line(w-12,2,cx+6,3)
      if(i<14)stamp(cx+6+2*sin(t*3),3+i*.55,'##/#')
      const tx=cx-17+round(sin(t*2))
      line(cx-13,h-4,tx,h-3+cos(2*t))
      stamp(tx-1,h-3+cos(2*t),'##/#')
      tuft(3,t)
    },6)
    wild('gepard','Gepardenjagd',(i,t)=>{
      const x=cx-10,b=3+round(cos(2*t))
      stamp(x,b,'................#..#/.#############.######/###.##.##.########.###/.#######.##.###..####')
      for(let j=0;j<10;j++)dot(x-j,b+2+2*sin(t*2+j*.45))
      legs(x+2,b+3,2*t,10,5);road(t)
    },8)
    wild('nashorn','Nashorn',(i,t)=>{
      const x=cx-11+round(2*sin(t)),y=2+round(.6*cos(t*2))
      stamp(x,y,'...########...##.....#/..##########..##....##/.################.####/######################/.#############...####/..###########')
      line(x+3,y+1,x-3,y+3+sin(t*3))
      legs(x+3,y+5,2*t,8,2);road(t)
    })
    wild('nilpferd','Nilpferd',(i,t)=>{
      const jaw=round(1.5+1.5*cos(t))
      stamp(cx-9,3-jaw,'..##..........##/...############/.###..######..###/##################/##..##########..##')
      for(const x of [cx-6,cx+5])line(x,7-jaw,x,8-jaw)
      stamp(cx-9,8,'##..............##/.################/..##############')
      for(let k=0;k<4;k++)both(s=>dot(cx+s*(11+k*3),h-2+sin(t*2+k)))
    },6)
    wild('zebra','Streifenritt',(i,t)=>{
      const x=cx-9,y=1+round(.5+.5*cos(t*2))
      stamp(x,y,'............##.#/...........#.####/..........##.#.###/.##.##.##.##.#..###/##.##.##.##.##/##.##.##.##.#/.##.##.##.##')
      line(x,y+4,x-4,y+4+2*sin(3*t));legs(x+1,y+6,2*t,9,3);road(t)
    })
    wild('flamingo','Flamingos',(i,t)=>{
      for(let j=0;j<3;j++){
        const x=cx-18+14*j,k=round(sin(t+j*2))
        stamp(x,4,'######/.######/..####')
        stamp(x+5+k,0,'.###/#..##/#...#')
        line(x+5+k,2,x+6,5)
        line(x+3,6,x+3,h-1);line(x+5,6,x+6+k,8);line(x+6+k,8,x+4+k,9)
        const q=(i+j*4)%12
        if(q<6)both(s=>dot(x+3+s*q,h-1))
      }
    },6)
    wild('krokodil','Krokodil',(i,t)=>{
      const x=cx-12,y=h-6
      stamp(x,y,'...#..#..#..##/..#############/##############/.############/..##......##/..###.....###')
      const y2=y-round(4*max(0,sin(t)))
      line(x+12,y,x+25,y2);line(x+12,y+1,x+25,y2+1)
      line(x+11,y+3,x+25,y+3)
      for(let j=0;j<5;j++)dot(x+15+j*2,y+2+(y2-y)*(3+j*2)/13)
      dot(x+12,y+1,0)
      for(let j=0;j<10;j++)dot(x-j,y+2+round(j*.24*sin(2*t+j*.3)))
        spark(w-5,2+round(1.3*sin(t*2)),1+round(.5+.5*cos(t*3)))
    })
    wild('gazelle','Gazellensprung',(i,t)=>{
      const x=cx-8,y=5-round(2*max(0,sin(t)))
      stamp(x,y-2,'...........####/..........##.###/############/.##########')
      both(s=>line(x+12+s,y-2,x+10+s*2,y-4))
      const q=5*max(0,sin(t))
      if(q>0)both(s=>line(x+5+4*s,y+1,x+5+(5+q)*s,y+4))
      else legs(x+1,y+1,t*3,8,3)
      tuft((w*1.25-w*i/24)%w,t);road(t)
    })
    wild('strauss','Straußenlauf',(i,t)=>{
      const x=cx-6,y=4+round(.5+.5*cos(t*2))
      stamp(x,y-1,'##.######/.##########/...#######/....#####')
      line(x+9,y,x+12+sin(t*2),1);stamp(x+11+sin(t*2),0,'###/#.###')
      legs(x+6,y+2,t*3,1,4);road(t)
    },8)
    wild('erdmaennchen','Erdmännchen',(i,t)=>{
      for(let j=0;j<3;j++){
        const x=cx+(j-1)*14,u=round(3.5*(1+cos(t+2*j)))
        stamp(x-3,u,'.#...#/#######/##.#.##/.##.##/..###/.#.#.#/.#.#.#/..###/.#####')
        for(let k=0;k<=5;k++)line(x-k,h-3+round(k/3),x+k,h-3+round(k/3))
        if(u<3)dot(x+2,u+4)
      }
    })
    wild('affe','Lianenschwung',(i,t)=>{
      const x=cx+round(11*sin(t)),y=round(3*cos(t)**2)
      line(cx,0,x,y+1)
      stamp(x-4,y+1,'#..###..#/.###.###/..#.#.#/..#####/...###')
      line(x-4,y+1,x-2,y+4);line(x+4,y+1,x+2,y+4)
      both(s=>line(x,y+5,x+3*s+sin(t),y+7))
      for(let j=0;j<8;j++)dot(x+j,y+5+sin(2*t+j*.66))
      stamp(0,0,'#######/###.#/##/#');stamp(w-6,0,'######/..####/..#.##/.....#')
    })
    wild('chamaeleon','Chamäleon',(i,t)=>{
      const x=cx-14
      stamp(x,2,'.......######/.....##########/....#########.###/.###.############/#..###########/#.##..##..##/.##..##....##')
      line(1,h-2,cx+10,h-2);line(cx+10,h-2,w-1,h-5)
      // Follow the fly, catch it, then draw it all the way back in.
      const k=(i+6)%24,d=k<10?0:k<13?(k-10)/3:k<18?(18-k)/5:0
      const u=x+15+round(14*d),v=6-round(3*d)
      if(d>0){
        line(x+15,6,u,v)
        stamp(u-1,v,'###/.#')
      }
      if(k<13){
        const fx=round(w-1-7*k/12+2*sin(t*2)),fy=round(3+sin(t*3))
        stamp(fx-2,fy-1,k%2?'#...#/.###.':'..#./#####')
      }
      const eye=x+12+round(sin(t))
      stamp(eye,3,'###/#.#/###')
      if(k===19)dot(eye+1,4)
      for(let j=0;j<3;j++)dot(x+6+2*j,4+round(sin(t+j)),0)
      tuft(2,t)
    })
    wild('gorilla','Brusttrommel',(i,t)=>{
      stamp(cx-10,0,'.......#####/......#######/....###.#.#.###/..#####.....#####/.#################/###################/#####..#####..#####/####...#####...####/###...#######...###/##...####.####...##/##..####...####..##')
      both(s=>{
        const q=round(2.5+2.5*sin(t*2+s*1.6)),u=cx+(7-q)*s
        for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)dot(u+j,6+k,0)
        line(cx+8*s,8,u,6)
        for(let j=-1;j<=1;j++)line(u-1,6+j,u+1,6+j)
        const d=(i+(s>0?6:0))%12
        if(d<9)for(let k=-1;k<=1;k++)line(cx+(11+d)*s,5+k*2,cx+(13+d)*s,5+k*3)
      })
      tuft(3,t);tuft(w-4,t+2)
    })
    wild('pfau','Pfauenrad',(i,t)=>{
      for(let j=-6;j<=6;j++){
        const a=j*(.18+.04*cos(t)),u=cx+round(19*sin(a)),v=h-2-round(8*cos(a))
        line(cx,h-2,u,v)
        spark(u,v,cos(t*2+j)>.15?2:1)
      }
      stamp(cx-1,4,'###/#.##/##/##/###/###')
      for(let j=0;j<5;j++)both(s=>dot(cx-1+(s===1?4:-1),h-2-j,0))
    },6)
  }
})()
