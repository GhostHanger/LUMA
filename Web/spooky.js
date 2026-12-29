// A pocket haunted house, with moving props and practical silhouettes.
(() => {
  globalThis.drawSpooky=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {round,floor,sin,cos,min,max,PI,abs}=Math
    const spooky=(id,name,paint,speed=6)=>loop('spuk-'+id,name,speed,24,paint,'Grusel')
    const stamp=(x,y,p)=>sprite(x,y,p.split('/'))
    const both=paint=>{for(const s of [-1,1])paint(s)}
    function haze(t){
      for(let j=0;j<7;j++){
        const x=(j*13+t*w/(2*PI))%w
        line(x,h-1-j%2,x+j%4,h-1-j%2)
      }
    }
    function candles(t){
      both(s=>{
        const x=cx+16*s
        stamp(x-1,h-6,'###/###/#.#/###/###/###')
        dot(x,h-8);dot(x+sin(t*3+s),h-9)
        if(cos(t*2+s)>0)dot(x,h-10)
        line(x-3,h-1,x+3,h-1)
      })
    }
    function bones(x,y,t){
      stamp(x-2,y,'.###/##.#/.##')
      line(x,y+3,x,y+6)
      both(s=>{
        for(let j=3;j<=5;j+=2)dot(x+s,y+j)
        const lift=round(2*cos(t+s))
        line(x+s,y+3,x+3*s,y+4);line(x+3*s,y+4,x+4*s,y+3+lift)
        line(x,y+6,x+2*s,y+7);line(x+2*s,y+7,x+s*(2+lift),y+9)
      })
    }
    spooky('kuerbis','Kürbisfratze',(i,t)=>{
      const x=cx+round(sin(t))
      line(x,2,x+2,0)
      for(let j=0;j<=8;j++){
        const u=round(11-6*(j/4-1)**2)
        line(x-u,j+2,x+u,j+2)
        if(j>0&&j<8)both(s=>dot(x+s*(u-2),j+2,0))
      }
      both(s=>{
        for(let k=0;k<4;k++){
          dot(x+(k+2)*s,5,0)
          if(k>0 && i!==17)dot(x+(k+2)*s,4,0)
          if(k===3 && i!==17)dot(x+5*s,3,0)
        }
        for(let k=0;k<=6;k++){
          dot(x+k*s,8-(k>4?1:0),0)
          if(k%3===1&&sin(2*t)>.1)dot(x+k*s,9,0)
        }
      })
      dot(x,6,0)
      candles(t)
    })
    spooky('mumie','Mumientanz',(i,t)=>{
      const x=cx+round(3*sin(t)),y=round(.5+.5*cos(t*2))
      stamp(x-4,y,'.#######/###..####/##.#.#.##/.##...##/..#####/..##..#/..#####/..#..##')
      both(s=>{
        const k=y+3+round(2*sin(t*2+s))
        line(x+3*s,y+4,x+9*s,k);line(x+5*s,y+5,x+9*s,k+1)
        line(x+s,y+7,x+2*s+sin(t*2),y+9)
        dot(x+3*s+sin(t*2),y+9)
        for(let j=0;j<9;j++)dot(x+(10+j)*s,k+sin(j*.8+2*t))
      })
    },7)
    spooky('vampir','Graf Vampir',(i,t)=>{
      const open=round(7*(1-cos(t)))
      both(s=>{
        const x=cx+s*(5+open)
        line(cx+2*s,h-1,x,3)
        line(cx+3*s,8,x,3)
        for(let j=0;j<open;j++)line(cx+(4+j)*s,h-1,cx+(4+j)*s,7-j*.25)
        dot(cx+4*s,5+sin(t*2+s))
      })
      stamp(cx-5,0,'.#########/###..#..###/##.......##/.#.##.##.#/.#.......#/..#######/...#...#/...#...#/....###')
      if(i===14)line(cx-3,4,cx+3,4)
      haze(t)
    })
    spooky('spinne','Fadenspinne',(i,t)=>{
      const x=cx+round(3*sin(t)),y=4+round(2*cos(t))
      line(cx,0,x,y)
      stamp(x-3,y-1,'.#####/#######/##.#.##/.#####/..#.#')
      both(s=>{
        for(let j=0;j<4;j++){
          const u=x+s*(6+j%2),v=y+j*2-3+round(sin(t*3+j+s))
          line(x+s*3,y+j-1,u,v);line(u,v,u+s*3,v+2)
        }
        const u=s>0?w-1:0
        for(let j=2;j<10;j+=3)line(u,j,u-j*s,0)
        line(u,0,u-7*s,7)
      })
    })
    spooky('villa','Spukvilla',(i,t)=>{
      stamp(cx-13,0,'....#.............#/...###.....#.....###/..#####...###...#####/...###...#####...###/...#.#.#########.#.#/...#####..###..#####/...#################/...#.#.####.####.#.#/...#######...#######/..########...########')
      for(let j=0;j<4;j++){
        const x=cx-7+j*3
        dot(x,7,+(cos(t+j*2)>0))
        dot(x,5,+(sin(2*t+j)>.1))
      }
      stamp(w-8,0,'.###/##/#/##/.###')
      for(let j=0;j<3;j++)line(1+j*2,9,2+j*2,5+j)
      haze(t)
      for(const s of [-1,1]){
        const x=cx+s*(16+3*sin(t)),y=2+sin(2*t+s)
        both(d=>line(x,y,x+d*3,y+1.5*sin(t*4+s)))
        dot(x,y+1)
      }
    })
    spooky('naht','Nahtmonster',(i,t)=>{
      stamp(cx-10,0,'..#################/..##..#..#..#..#.##/..#...............#/..#..####...####..#/..#...............#/###...............###/###...............###/..#...............#/..#..#..#..#..#...#/...###############')
      both(s=>{
        const u=cx+4*s+round(1.5*sin(t))
        line(u,4,u,5);dot(u+1,5)
        for(let j=0;j<5;j++)dot(cx+s*(12+j*2),5+round(2*cos(3*t+j)))
      })
      line(cx-4,7,cx+4,7)
    })
    spooky('grab','Grabeshand',(i,t)=>{
      const y=h-3-round(5*(1+sin(t))*.5)
      stamp(cx-4,y,'..#.#.#/..#.#.#/..#######/#.######/.#######/..#####/..####/..####/..####')
      both(s=>{
        const x=cx+14*s
        stamp(x-4,h-8,'..#####/.#######/####.####/##.....##/####.####/####.####/#########/#########')
        const d=round(4*(1+cos(t*2+s)))
        dot(cx+s*(4+d),h-2-2*sin(d*.4))
      })
      haze(t)
    })
    spooky('knochen','Knochentrio',(i,t)=>{
      for(let j=-1;j<=1;j++){
        const x=cx+14*j+round(2*sin(t+j))
        bones(x,round(.5+.5*cos(t*2+j)),t*2+j)
      }
    },7)
    spooky('sarg','Knarrender Sarg',(i,t)=>{
      const tilt=round(6*(1-cos(t)))
      stamp(cx-8,0,'..#######/.#.......#/#.........#/#.........#/#.........#/.#.......#/.#.......#/..#.....#/..#.....#/..#.....#/...#####')
      if(tilt>4)stamp(cx-6,3,'##..##/#....#/..##')
      const x=cx-8+tilt
      for(let j=0;j<10;j++){
        const r=j<2?3+j:5-floor(j/4)
        line(x+5-r,j,x+5+r,j)
        if(j>=2&&j<=7)dot(x+5,j,0)
        if(j===4)for(let k=-2;k<=2;k++)dot(x+5+k,j,0)
      }
      candles(t)
    })
    spooky('wolf','Wolfsruf',(i,t)=>{
      stamp(cx-10,0,'...#....#/...##..###/....#######...####/....######...####/..###########/.##########/....######/...#######/..########/.##########/############')
      dot(cx-3,4,0)
      const x=cx+6
      line(cx,6,x,4+round(1.5*sin(t*2)))
      for(let j=0;j<3;j++){
        const r=(i+8*j)%24/24
        for(let k=-2;k<=2;k++)dot(x+2+10*r-k*k*.3,3+k*(1+r*.5))
      }
      stamp(1,0,'..###/.#####/#######/#######/.#####/..###')
      haze(t)
    })
    spooky('bettuch','Wandgespenster',(i,t)=>{
      for(let k=0;k<2;k++){
        const x=round(cx-5+(k?-1:1)*(9+6*cos(t))),y=1+round(cos(t*2+k))
        stamp(x,y,'...####/..######/.##.##.##/##########/####..####/.###..###/.########')
        for(let j=0;j<4;j++)dot(x+1+2*j,y+7+sin(t*3+j))
        if(cos(t)<-.4)for(let j=0;j<4;j++)dot(cx+(k?1:-1)*(3+j),j*2+round(sin(2*t+j)))
      }
      for(let j=0;j<h;j++){
        line(cx-1,j,cx+1,j)
        if(j%3===0)line(cx-2,j,cx+2,j)
      }
    })
    spooky('maske','Maskenball',(i,t)=>{
      both(s=>{
        const x=cx-7+s*10+round(2*sin(t))
        stamp(x,1,'#.............#/.#############/.##...###...##/.#############/..###########/...#########/....#######/.....#####/......###')
        for(let k=-3;k<=3;k++)dot(x+7+k,6+s*round(cos(t*2)*(1-k*k/9)),0)
        line(x+(s>0?13:1),4,x+(s>0?16:-2),h-1)
      })
      spark(cx,1+round(3+3*cos(t*2)),1+(i%6<3?1:0))
    })
    spooky('tuer','Geheimtür',(i,t)=>{
      stamp(cx-8,0,'#################/##.............##/##.............##/##.............##/##.............##/##.............##/##.............##/##.............##/##.............##/##.............##/##.............##')
      const edge=cx-round(6*cos(t))
      for(let j=1;j<h;j++)line(cx-7,j,edge,j)
      dot(edge-1,6,0)
      if(edge<cx-1){
        const x=cx+1+round(sin(2*t))
        stamp(x,4,'##.##/#..#')
      }
      candles(t)
    })
    spooky('scheuche','Vogelscheuche',(i,t)=>{
      line(cx,0,cx,h-1)
      stamp(cx-6,0,'....#####/...#######/#############/...##.#.##/....#####/.....###')
      line(cx-11,6,cx+11,6)
      both(s=>{
        const x=cx+s*8
        line(cx+s*2,6,cx+s*4,9+sin(t*2))
        for(let j=0;j<3;j++)line(x+j*s,6,x+(j+1)*s+sin(t+j),8)
        const u=cx+s*(13+5*sin(t)),v=3+sin(t*2+s)
        line(u-2,v-cos(3*t),u,v);line(u,v,u+2,v-cos(3*t))
      })
      haze(t)
    })
    spooky('kiste','Schreckbox',(i,t)=>{
      const y=round(3+3*cos(t)),x=cx+round(2*sin(t))
      stamp(x-5,y,'.###...###/##.#####.##/.##.#.#.##/..#######/...#.#.#')
      for(let j=y+5;j<h-3;j++)line(x-2+sin(j*3),j,x+2+sin(j*3),j)
      for(let j=h-4;j<h;j++)line(cx-7,j,cx+7,j)
      for(let j=0;j<4;j++)dot(cx-1+j%2,h-4+j,0)
      both(s=>{
        line(cx+s*7,h-4,cx+s*(8+5*(1-y/6)),h-4-y/2)
        if(y<4)spark(cx+s*14,2+y,3-floor(y/2))
        for(let j=0;j<3;j++)dot(cx+s*(12+3*j),h-2+sin(t*3+j+s))
      })
    },7)
    spooky('kerze','Irrlichter',(i,t)=>{
      for(let j=0;j<4;j++){
        const x=cx-17+j*11+round(sin(t+j)),y=3+round(2*cos(t+j))
        stamp(x-3,y,'.#####/#######/##.#.##/.#####/..###')
        for(let k=0;k<3;k++){
          dot(x+sin(2*t+k),y-k)
          dot(x+2*cos(t*3+k),y+4+k)
        }
      }
      haze(t)
    })
  }
})()
