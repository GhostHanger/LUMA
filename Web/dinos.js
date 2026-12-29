// Prehistoric silhouettes, fossils and close-ups for an eleven-row display.
(() => {
  globalThis.drawDinos=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {round,floor,max,min,sin,cos,abs,PI}=Math
    const dino=(id,name,draw,speed=7)=>loop('dino-'+id,name,speed,24,draw,'Dinosaurier')
    const stamp=(x,y,p)=>sprite(x,y,p.split('/'))
    const both=draw=>{for(const s of [-1,1])draw(s)}
    function track(i){
      for(let j=0;j<7;j++){
        const x=round(w*((24-i+j*7)%24)/24)
        for(let k=0;k<=j%3;k++)dot((x+k)%w,h-1)
      }
    }
    function fern(x,t,l=5){
      for(let k=0;k<l;k++){
        const u=x+round(k/l*sin(t))
        dot(u,h-1-k)
        if(k%2===1)both(s=>line(u,h-1-k,u+s*2,h-2-k))
      }
    }
    function walk(x,y,gap,a,stride){
      for(let j=0;j<4;j++){
        const u=x+(j>1?gap:0)+(j%2?1:-1),p=a+j*PI+(j<2?0:1.6)
        const v=u+stride*cos(p)
        const b=h-2-round(max(0,sin(p)))
        line(u,y,v,b);dot(v+1,b)
      }
    }
    function cry(x,y,i){
      for(let j=0;j<3;j++){
        const p=(i+8*j)%24/24
        const u=x+round(10*p),d=round(1+p*3)
        line(u-d*.5,y-d,u,y);line(u,y,u-d*.5,y+d)
      }
    }
    dino('rex','T. rex brüllt',(i,t)=>{
      const x=cx-16+round(sin(t))
      stamp(x,0,'....##########/...###############/..#####..#############/.#######.##########.###/.######################/#########.#.#.#.#.#.#/########/#######/######/######/#######')
      const gape=round(2-2*cos(t))
      for(let j=0;j<15;j++){
        const y=6+round(j*gape/14)
        dot(x+6+j,y)
        if(j<12)dot(x+6+j,y+1)
        if(j%2===1)dot(x+6+j,y-1)
      }
      if(i===18)line(x+7,2,x+8,2)
      if(gape>1)cry(x+24,6,i)
      else for(let j=0;j<3;j++)dot(x+23+j,2+round(sin(t*3+j)))
      fern(2,t,5)
    },6)
    dino('langhals','Brachiosaurus',(i,t)=>{
      const x=cx-11,u=cx+7+round((w-cx-19)*sin(t)),y=round(1+cos(t))
      stamp(x,h-7,'...#########/.#############/###############/.#############/..##.##..##.##/..##.##..##.##/..##.##..##.##')
      for(let j=0;j<=10;j++){
        const f=j/10,k=h-4+f*(y+1-h+4)
        line(x+13+(u-x-13)*f,k,x+16+(u-x-16)*f,k)
        dot(x-j,h-5+j*.23*sin(t+j*.24))
        if(j<7)dot(x-j,h-4+j*.23*sin(t+j*.24))
      }
      stamp(u,y,'#####/#.#####/..####')
      line(w-4,h-1,w-4,2)
      stamp(w-6,0,'.####/######/..###')
      // The canopy yields when the muzzle reaches it. Leaves flutter loose.
      const bend=round(max(0,sin(t))*2)
      line(w-4,2,w-8,1+bend)
      for(let j=0;j<2;j++){
        const age=(i+18-j*4)%24
        if(age<14)stamp(w-8+2*sin(.52*age+j),3+age*.51,'##/.#')
      }
      fern(3,t,4)
    },6)
    dino('horn','Triceratops',(i,t)=>{
      const x=cx-13+round(2*sin(t)),y=2+round(.5+.5*cos(t*2))
      stamp(x,y,'...............##/...###############/.##################/#################.####/.######################/...#############.####')
      stamp(x+13,y-2,'#.#.#/######/#######/######/######')
      const k=round(sin(t*2))
      line(x+17,y+2,x+23,y-1+k)
      line(x+19,y+2,x+26,y+k)
      line(x+21,y+4,x+25,y+2+k)
      dot(x+19,y+3,0)
      for(let j=0;j<8;j++)dot(x-j,y+3+1.5*sin(t*2+j*.25))
      walk(x+4,y+5,9,t*2,2);track(i)
    })
    dino('flug','Flugsaurier',(i,t)=>{
      // The wings flex progressively from the shoulders to their pointed tips.
      const x=cx-10+round(2*cos(t)),y=cy+round(sin(t))
      stamp(x,y-1,'..........##/...###########/#############.#######/....#########')
      line(x+13,y,x+7,y-3)
      line(x+14,y+1,x+20,y+1)
      const lift=round(2.2*sin(2*t)),tip=round(4*sin(2*t-.95))
      for(let j=0;j<14;j++){
        const f=j/13
        line(x+9-j,y+round(f*lift),x+11-j,y+round(f*tip)-round(2*(1-f)))
      }
      line(x-4,y+lift,x-8,y+tip)
      line(x+8,y+1,x-3,y+1-round(tip*.8))
      for(let j=0;j<4;j++){
        const u=round(w*((24-i+6*j)%24)/24)
        line(u,h-1,u+4,h-1);dot(u+2,h-2)
      }
    })
    dino('ei','Dinobaby',(i,t)=>{
      const q=round(2.5*(1-cos(t))),u=cx-2+round(sin(t*2))
      stamp(cx-11,h-3,'.#..#.............#..#/#######################/..###################')
      if(q>0){
        stamp(u,h-4-q,'#####/##.####/#######/###/###/###')
        dot(u+3,h-2-q,0)
      }
      stamp(cx-6,h-6,'#..##...##..#/#############/#############/.###########')
      stamp(cx-5,h-9-q*.45,'...#####/.#########/#.##...##.#')
      for(let j=0;j<3;j++)both(s=>{
        const f=(i+4*j)%12/12
        if(q>2)dot(cx+s*(7+11*f),h-3-5*sin(f*PI))
      })
      fern(3,t);fern(w-4,t+2)
    },6)
    dino('raptor','Raptorensprung',(i,t)=>{
      const jump=max(0,-cos(t)),x=cx-8+round(2*sin(t)),y=5-round(3*jump)
      stamp(x,y-2,'............####/...........##.####/..........########/...###########/##########.##/..#####.....##')
      for(let j=0;j<12;j++)dot(x-j,y+2-round(j*.26+sin(t+j*.3)))
      both(s=>{
        const u=x+4+s*(3+3*jump)*cos(t*2)
        line(x+4,y+3,u,y+4);line(u,y+4,u+1+s,y+5);dot(u+2+s,y+5)
      })
      const rock=cx-round(w*sin(t/2-PI/2))
      stamp(rock-3,h-3,'..###/.#####/#######')
      track(i)
    },8)
    dino('panzer','Ankylosaurus',(i,t)=>{
      const x=cx-7+round(sin(t))
      stamp(x,h-8,'....#..#..#..#/..#.##########.#/.################/#################.####/.###############.###.##/..#############...####')
      for(let j=0;j<6;j++)dot(x+2+j*2,h-5-j%2,0)
      const u=x-9+round(sin(t)),v=4+round(3*cos(t*2))
      line(x+2,h-4,u,v);line(x+2,h-5,u,v-1)
      stamp(u-2,v-1,'.###/#####/.###')
      walk(x+4,h-3,8,t*2,1.3);track(i)
    })
    dino('segel','Spinosaurus',(i,t)=>{
      const x=cx-11+round(2*cos(t)),b=h-4
      for(let j=0;j<15;j++){
        const k=round(1+5*sin(j*PI/14))
        line(x+j,b-1,x+j,b-k)
        if(j%3===0)dot(x+j,b-k+1,0)
      }
      stamp(x,b-3,'................###/...###########.##.######/##########################/###############/..############')
      for(let j=0;j<9;j++)dot(x-j,b+sin(j*.45+t*2))
      for(let j=0;j<w;j++)if((j+i)%7<5)dot(j,h-2+sin(j*.7+t*2))
      const q=i/24
      stamp(w-6-round(q*10),h-2-round(3*sin(PI*q)),'#.#/.###')
    })
    dino('spuren','Dreizehenspuren',(i,t)=>{
      // A new impression on each beat. Three toes fan out ahead of the heel.
      for(let j=0;j<6;j++){
        const age=(i+24-4*j)%24
        if(age>19)continue
        const x=cx-20+7*j,y=j%2?1:h-6
        if(age<16)stamp(x,y,'...##/.##./###.##/.##/...##')
        else stamp(x,y,'...#/.#/#..#/.#/...#')
        if(age<4){
          // A puff of dust rolls out behind the newest heel.
          const r=age+1,lift=round(2*sin(PI*age/4))
          both(s=>line(x-r,y+2+s*(1+r*.5)-lift,x-r-1,y+2+s*r-lift))
          dot(x+4+r,y+1-lift);dot(x+4+r,y+3+lift)
        }
      }
      fern(1,t,3);fern(w-2,t,4)
    },6)
    dino('fossil','Fossiliensuche',(i,t)=>{
      const skull=['...##########','..##....##########','.##......##...#######','###.....###.....###.##','########.#############','##..###..#.#.#.#.#.#.#','.#...##','..###..#.#.#.#.#.#.#','....################']
      const edge=round(12+15*sin(t))
      skull.forEach((row,j)=>{
        for(let k=0;k<row.length;k++){
          const x=cx-11+k
          if(k<edge){if(row[k]==='#')dot(x,j+1)}
          else if((k*3+j*5)%11<3)dot(x,j+1)
        }
      })
      const x=cx-11+edge,y=5+round(2*sin(3*t))
      for(let j=0;j<3;j++)line(x+j,y,x+j-1,y+3)
      line(x+1,y,x+6,y-5);line(x+2,y,x+7,y-5)
      for(let j=0;j<3;j++){
        const p=(i+4*j)%12/12
        dot(x+2+6*p,y+3-3*sin(p*PI))
      }
    },6)
    dino('kamm','Parasaurolophus',(i,t)=>{
      const x=cx-12,y=round(1+cos(t))
      stamp(x,h-6,'...#########/.##############/################/...###########/...##......###/...###.....####')
      for(let j=0;j<4;j++)line(x+10+j,h-4,x+15+j,y+2)
      stamp(x+14,y+1,'#####/.#.####/..#####')
      line(x+15,y+1,x+7,0);line(x+15,y+2,x+8,1)
      for(let j=0;j<9;j++)dot(x-j,h-4-sin(t+j*.4))
      cry(x+22,4,i);fern(2,t,5)
    })
    dino('nasen','Nasenkuss',(i,t)=>{
      const gap=round(3+3*cos(t))
      both(s=>{
        const x=cx+s*(1+gap)
        for(let k=0;k<10;k++){
          const y=5+round(1.3*sin(t+s))
          const r=k<4?1:2
          line(x+s*k,y-r,x+s*k,y+r)
          if(k===6||k===1)dot(x+s*k,y-1,0)
          if(k>6)line(x+s*k,y+1,x+s*(k+4),h-1)
        }
        fern(s<0?2:w-3,t+s,4)
      })
      if(gap<3)stamp(cx-2,0,'##.##/#####/.###/..#')
    },6)
    dino('skelett','Dinoskelett',(i,t)=>{
      const x=cx-12,y=4,nod=round(sin(2*t))
      stamp(x+16,y-3+nod,'.#####/##..####/#########/.#.#.#.#')
      line(x,y,x+16,y);line(x+15,y,x+17,y-2+nod)
      line(x+15,y+1,x+18+nod,y+3);dot(x+19+nod,y+2)
      for(let j=0;j<6;j++){
        const u=x+2+j*2
        line(u,y,u-1,y+2);dot(u,y+3)
      }
      for(let j=0;j<10;j++)dot(x-j,y+round(j*.24*sin(2*t-j*.15)))
      walk(x+4,y+3,8,t*2,2);track(i)
    })
    dino('feder','Urvogel',(i,t)=>{
      const x=cx-8,y=cy
      stamp(x,y-3,'...........####/..........##.###/.......###########/...##########/###########')
      for(let j=0;j<5;j++){
        const u=x-6+j,v=y+round((4-j*.4)*sin(2*t+j*.28))
        line(x+8,y,u,v);dot(u-1,v)
      }
      both(s=>line(x+6+s,y+1,x+6+s*2,y+3))
      line(1,h-1,w-5,h-4);line(w-12,h-4,w-2,h-7)
      for(let j=0;j<4;j++)dot(w-5+j,h-8+sin(t+j))
    })
    dino('jagd','Libellenjagd',(i,t)=>{
      const x=cx-19+round(2*sin(t))
      for(let j=0;j<2;j++){
        const u=x+13*j,y=4+round(sin(t*3+j))
        stamp(u,y,'.......###/......##.##/..#######/######')
        line(u+3,y+3,u-3,y+1+sin(t*2))
        both(s=>line(u+4,y+3,u+4+s*2*cos(t*3+j),h-2))
      }
      const u=cx+14+round(3*cos(t)),v=3+round(1.5*sin(t*2))
      line(u-4,v,u+2,v);dot(u+2,v-1)
      both(s=>line(u,v,u-2,v+s*(1+sin(t*4))))
      track(i)
    })
    dino('meteor','Meteoritenschauer',(i,t)=>{
      stamp(1,h-7,'...###/..##.###/..#####/..##/.###/#######/##########')
      stamp(w-12,h-6,'...###/.###.##/######/....####/....########/..##########')
      for(let j=0;j<4;j++){
        const q=((i+j*6)%24)/24
        const x=cx-10+j*6+11*q,y=h*q
        line(x,y,x-5,y-4);dot(x-1,y);dot(x,y-1)
        if(q>.82)spark(x,h-2,2)
      }
      for(let k=0;k<w;k+=3)dot(k,h-1)
      fern(10,t,3);fern(w-13,t+2,3)
    })
  }
})()
