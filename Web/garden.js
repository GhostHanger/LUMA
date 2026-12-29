// Seeds, harvests and small scenes from the garden.
(() => {
  globalThis.drawGarden=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {round,floor,max,min,sin,cos,abs,PI}=Math
    const base=h-1
    const scene=(id,name,paint,speed=6)=>loop('garten-'+id,name,speed,24,paint,'Garten')
    const stamp=(x,y,p)=>sprite(x,y,p.split('/'))
    const both=draw=>{for(const s of [-1,1])draw(s)}
    function leaf(x,y,s,r){
      for(let j=0;j<r;j++){
        const d=sin(j*PI/r)*r*.28
        line(x+s*j,y-j*.5-d,x+s*j,y-j*.5+d)
      }
    }
    function soil(y){
      line(0,y,w-1,y)
      for(let x=1;x<w;x+=5)dot(x,y+1+x%2)
    }
    function rays(x,y,t,n=10){
      for(let j=0;j<n;j++){
        const a=t+j*2*PI/n
        line(x+3*cos(a),y+3*sin(a),x+4.5*cos(a),y+4.5*sin(a))
      }
    }
    function tree(x,t){
      line(x,3,x,base);line(x+1,4,x+1,base)
      both(s=>{
        line(x,7,x+7*s,4)
        line(x+5*s,5,x+4*s,3)
        line(x,base-1,x+4*s,base)
      })
      const u=x+round(sin(t))
      stamp(u-12,0,'.........#######/....#######...#######/..###...............###/##.....................##/.###.................###/...######........######')
    }
    scene('samen','Saatgut aus der Tüte',(i,t)=>{
      soil(base-2)
      const x=cx+round(8*sin(t))
      stamp(x-6,0,'..##########/.###....###/####.##.##/.###....#/..######/...####/....##')
      for(let j=0;j<3;j++){
        const k=(i+j*8)%24/24
        stamp(x+2+j,4+4*k*k,'##')
      }
      for(let j=0;j<5;j++)stamp(cx-16+8*j,base-1,'##/#')
    })
    scene('kanne','Gießkanne im Beet',(i,t)=>{
      const dx=round(3*sin(t)),dy=round(.5+.5*cos(t))
      stamp(3+dx,dy,'.....########/....#........#/..##############/.##.############/#...##........##/#...##........##/.##.############/..##############/....############')
      line(18+dx,6+dy,26+dx,2+dy);line(18+dx,7+dy,27+dx,3+dy);line(25+dx,1+dy,29+dx,4+dy)
      for(let j=0;j<9;j++){
        const k=(i+5*j)%12/12
        dot(27+dx*(1-k)+j*.35+k*(6+j),2+dy+j*.25+6*k*k)
      }
      soil(base-1)
      for(let x=30;x<w;x+=5)stamp(x,base-3,'#..#/.##')
    })
    scene('spross','Zwei kleine Keimblätter',(i,t)=>{
      const r=sin(t/2),y=8-5*r
      soil(8)
      line(cx,8,cx+sin(t),y)
      both(s=>{
        leaf(cx+sin(t),y+1,s,round(8*r))
        line(cx,8,cx+4*s*r,base)
      })
      stamp(cx-2,7,'.###/#####')
      for(let j=0;j<3;j++)dot(5+j*3,base-(i+j*4)%11)
      rays(w-6,3,t*.5,6);stamp(w-7,2,'###/###/###')
    })
    scene('sonnenblume','Sonnenblume im Wind',(_,t)=>{
      const x=cx+round(4*sin(t))
      line(cx,base,x,6)
      leaf(cx,base,-1,7);leaf(cx,base,1,8)
      stamp(x-2,2,'.###/##.##/#.#.#/##.##/.###')
      rays(x,4,.5*sin(t),12)
      both(s=>{
        const u=cx+15*s+sin(t+s)
        line(u,7,cx+s*14,base)
        stamp(u-2,3+sin(t+s),'.#.#/#.#.#/.###/#.#.#')
      })
    })
    scene('bluete','Apfelblüten im April',(i,t)=>{
      line(0,base,cx,6);line(cx,6,w-1,2)
      for(let j=0;j<4;j++){
        const x=6+j*10,y=6-j
        const r=1.5+sin(t-j*.65)
        line(x,y,x+2,y+2)
        for(let k=0;k<5;k++){
          const a=k*2*PI/5
          stamp(x+r*cos(a),y+r*sin(a),'##/##')
        }
        dot(x+1,y+1,0)
      }
      for(let k=0;k<3;k++)dot(10*k+i*.55,(i+k*4)%12)
    })
    scene('apfelbaum','Äpfel werden reif',(_,t)=>{
      tree(cx,t)
      both(s=>{
        const x=cx+5*s+sin(t)
        if(sin(t+s)>.15)stamp(x-1,2,'###/#.#/###')
        else stamp(x,2,'#/#')
        const y=4+2*sin(t+s)
        line(cx+10*s,4,cx+10*s,y)
        stamp(cx+10*s-1,y,'###/###/.#')
      })
      both(s=>leaf(cx+14*s,base,s,6))
    })
    scene('leiter','Ernte mit der Obstleiter',(i,t)=>{
      tree(14,t)
      for(let j=0;j<6;j++)line(18+j*2,2*j,25+j*2,2*j)
      both(s=>line(22+3*s,0,32+3*s,base))
      stamp(7,3,'###/###/.#')
      const q=min(1,i/18)
      const u=22+8*q,v=1+6*q
      stamp(u-1,v,'###/.#./###/#.#')
      line(u,v+1,18+17*q,3-3*sin(q*PI)+q*4)
      stamp(18+17*q,3-3*sin(q*PI)+q*4,'###/###/.#')
      if(i>18)both(s=>dot(w-7+s*(i-17),base-3-abs(sin(t))*3))
      stamp(w-11,base-3,'##########/.#.#..#.#/.########/..######')
    })
    scene('presse','Apfelmost aus der Presse',(i,t)=>{
      const y=round(1.5-1.5*cos(t))
      stamp(cx-16,0,'####################/.##..............##/.##..............##/.##..............##/.##..............##/.##..............##/.##..............##/.##..............##/.##################/.##..............##/####............####')
      line(cx-6,0,cx-6,y+2)
      stamp(cx-13,y+2,'##############/##############')
      for(let j=0;j<5;j++)line(cx-12+3*j,y+4,cx-12+3*j,7)
      line(cx+2,7,cx+9,7)
      stamp(cx+6,7,'#.......#/#.......#/#.......#/#########')
      if(i>6)line(cx+9,7,cx+9,9)
      if(i>10)line(cx+7,9,cx+8+min(5,(i-10)/2),9)
    })
    scene('maeher','Frisch gemähter Rasen',(i,t)=>{
      const x=cx-9+round(2*sin(t))
      stamp(x,3,'.....######/....########/....########/#################/.###############')
      line(x+2,6,x-5,0);line(x-9,0,x-3,0)
      for(const u of [x+3,x+13]){
        stamp(u-2,7,'.###/#...#/#...#/.###')
        dot(u+cos(3*t),8+sin(3*t))
      }
      for(let j=0;j<w;j+=3){
        const u=j-i%3
        if(u>x+17)line(u,base,u+1,base-4-j%2)
        else dot(u,base)
      }
      for(let j=0;j<7;j++){
        const q=((i+j*3)%24)/24
        dot(x-q*12,6-4*sin(PI*q)+4*q)
      }
    },7)
    scene('hecke','Heckenschere',(_,t)=>{
      const gap=round(2+2*cos(3*t))
      both(s=>{
        line(cx-3,5,cx+10,5+s*gap)
        line(cx-3,5,cx-13,5-gap*s)
        stamp(cx-18,4-gap*s,'#######/#######/#######')
      })
      for(let j=0;j<14;j++){
        const x=cx+8+j,y=6+round(2*sin(t+j))
        line(x,base,x,y)
      }
      for(let j=0;j<4;j++)stamp(cx+9+j*3,1+sin(3*t+j),'##/#')
    })
    scene('wagen','Schubkarre voller Blumen',(i,t)=>{
      stamp(cx-12,4,'########################/.######################/..###################/...################')
      line(cx-11,5,cx-18,3);line(cx-7,7,cx-6,base)
      stamp(cx+5,7,'.###/#...#/#...#/.###')
      dot(cx+7+cos(3*t),8+sin(3*t))
      for(let j=-2;j<3;j++)stamp(cx-2+j*4+sin(t*2+j),.5+.5*cos(t*2+j),'.#/#.#/.#/.#')
      for(let j=0;j<7;j++)dot((j*7+w-2*i%w)%w,base)
    })
    scene('sprenger','Rasensprenger',(i,t)=>{
      stamp(cx-5,7,'...#####/....###/..#######/###########')
      for(let j=0;j<7;j++){
        const d=15*sin(t)+2*(j-3)
        for(let k=0;k<5;k++){
          const q=((i+k*5+2*j)%24)/24
          dot(cx+d*q,7-(5+j%3)*sin(PI*q)+q*q*3)
        }
      }
      for(let x=1;x<w;x+=4)dot(x,base)
    },7)
    scene('glas','Gewächshaus mit Dachluke',(_,t)=>{
      both(s=>{
        line(cx,0,cx+s*16,4)
        line(cx+s*16,4,cx+s*16,base)
        line(cx+s*16,4,cx,4)
        for(let j=0;j<3;j++){
          const x=cx+s*(j*5+1)
          line(x,4,x,base)
          const v=base-3+round(sin(t*2+j+s))
          stamp(x+2*s-1,v,'#.#/.#')
          line(x+2*s,v+1,x+2*s,base)
        }
      })
      line(cx,0,cx+11,1.5+1.5*cos(t))
      line(cx+11,1.5+1.5*cos(t),cx+11,3)
      line(cx-16,base,cx+16,base)
    })
    scene('bohne','Bohnenranke',(i,t)=>{
      for(let j=-1;j<2;j++){
        const x=cx+j*13
        line(x,0,x,base)
        const height=min(base,round(6+5*sin(t+j*.8)))
        for(let k=0;k<height;k++){
          const u=x+round(2*sin(k*1.3)),v=x+round(2*sin((k+1)*1.3))
          line(u,base-k,v,base-k-1)
          if(k%3===0)leaf(u,base-k,k%2?-1:1,4)
        }
      }
      soil(base-1)
    })
    scene('tomaten','Tomaten an der Rispe',(_,t)=>{
      const x=cx-9
      line(1,1,cx,1);line(cx,1,w-2,4)
      for(let j=0;j<3;j++){
        const u=x+j*10+round(2*sin(t+j)),y=4+j
        line(x+7*j,1,u,y)
        stamp(u-3,y-1,'#..#..#/.#####/##.####/#######/.#####')
      }
      leaf(cx-16,5,1,7)
    })
    scene('beere','Erdbeerzeit',(i,t)=>{
      const x=cx+round(3*sin(t))
      line(cx-4,0,x,2)
      both(s=>leaf(x,3,s,7))
      stamp(x-6,3,'.#####.#####/#############/##.###.###.##/.###########/..##.###.##/...#######/.....#.#/......#')
      both(s=>spark(cx+s*14,4+2*sin(t+s),1+(i+3*s+6)%9%3))
    })
    scene('pusteblume','Pusteblume',(i,t)=>{
      line(8,base,11,4);leaf(8,base,-1,5)
      for(let j=0;j<9;j++){
        const a=j*2*PI/9,q=max(0,(i-j*2)/12)
        const x=11+4*cos(a)+q*30,y=4+3*sin(a)+q*sin(t+j)
        if(q===0)line(11,4,x,y)
        else line(x-1,y+1,x-2,y+2)
        stamp(x-1,y,'#.#/.#')
      }
    })
    scene('bambus','Bambushain',(_,t)=>{
      for(let j=0;j<5;j++){
        const x=5+j*8,d=round(2*cos(t+j))
        for(let k=0;k<h;k++){
          const u=x+d*(1-k/h)
          dot(u,k);dot(u+1,k)
          if((k+j)%5===0){
            line(u-1,k,u+2,k)
            leaf(u,k+1,j%2?-1:1,5)
          }
        }
      }
    })
    scene('teich','Koi im Gartenteich',(i,t)=>{
      const x=cx-9+6*sin(t)
      for(let j=0;j<16;j++){
        const y=4+1.5*sin(2*t+j*.45),r=round(2.5*sin(j*.19))
        line(x+j,y-r,x+j,y+r)
        if(j===5||j===8||j===12)dot(x+j,y,0)
      }
      both(s=>line(x,4+1.5*sin(2*t),x-5,4+2*sin(2*t)+s*2))
      stamp(1,0,'.####/##..##/####/.#####');stamp(w-9,7,'.######/####/#######/.#####')
      for(let j=0;j<3;j++)dot(x+17+j,4-j+sin(t+j))
    })
    scene('brunnen','Springbrunnen im Park',(i,t)=>{
      stamp(cx-12,6,'#########################/.#######################/.........#######/........#########/......#############')
      for(let j=0;j<5;j++){
        const a=j*.8
        both(s=>{
          for(let k=0;k<5;k++){
            const p=(i+k*5+j)%24/24
            dot(cx+s*p*(4+a*2),6-(6-a)*sin(p*PI))
          }
        })
      }
      both(s=>leaf(cx+15*s,base,s,6))
    },7)
    scene('seerosenteich','Seerose öffnet sich',(_,t)=>{
      const q=(1-cos(t))/2
      stamp(cx-15,7,'.....##################/..#########################/###############...############/....########################')
      for(let j=-3;j<=3;j++){
        const d=j*(1+3*q),y=1+abs(j)*1.3*q
        line(cx,7,cx+d,y)
        line(cx+2*j,7,cx+d,y);line(cx+2*j+1,7,cx+d+1,y)
      }
      both(s=>line(cx+17*s,8+sin(t),cx+21*s,8+sin(t)))
    })
    scene('schnecke','Schnecke am Salat',(i,t)=>{
      const x=cx-10-round(4*cos(t))
      stamp(x,1,'...#####/..#######/.##.....##/##..###..##/##.#..##.##/##..####.##/.##.....##/..########/###############/..############')
      const u=x+13+sin(2*t)
      stamp(u-2,5,'.####/######/######/#####')
      both(s=>{line(u+s,5,u+2*s+sin(t*2),2);dot(u+2*s+sin(t*2)+1,2)})
      for(let j=0;j<3;j++)leaf(w-2-j*2,base,-1,5+j)
    })
    scene('windspiel','Bambuswindspiel',(_,t)=>{
      line(cx-14,0,cx+14,0)
      for(let j=-3;j<=3;j++){
        const x=cx+j*4,y=8-abs(j),d=2*sin(t*2+j*.7)
        line(x,0,x+d,3)
        line(x+d,3,x+d,y);line(x+d+1,3,x+d+1,y)
      }
      const x=cx+7*sin(t*2)
      line(cx,2,x,9);stamp(x-2,8,'#####/.###')
      both(s=>spark(cx+s*18,5,1+round(1+cos(t*3+s))))
    })
    scene('haengestuhl','Schaukelsitz am Baum',(_,t)=>{
      line(0,1,w-1,1)
      const d=7*sin(t),y=9-3*sin(t)**2
      both(s=>{
        line(cx+6*s,1,cx+6*s+d,y)
        leaf(cx+12*s,4,s,7)
      })
      line(cx-7+d,y,cx+7+d,y);line(cx-7+d,y+1,cx+7+d,y+1)
    })
    scene('wurm','Regenwurm unter der Erde',(i,t)=>{
      soil(3)
      for(let j=0;j<5;j++)stamp(2+j*9,0,'#...#/.#.#/..#')
      for(let j=0;j<24;j++){
        const x=cx-12+6*sin(t)+j,y=7+2*sin(j*.54-2*t)
        dot(x,y);dot(x,y+1)
        if(j%5===3)dot(x,y,0)
      }
      for(let j=0;j<7;j++)dot(j*7,base-j%4)
    })
  }
})()
