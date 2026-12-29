// Robotik. Piko has a square head with an antenna. Lumi has a domed visor.
(() => {
  globalThis.drawRobots=({w,h,cx,loop,dot,line,sprite,spark})=>{
    const {round,floor,sin,cos,min,max,abs,PI}=Math
    const base=h-1
    const robot=(id,name,draw,speed=7)=>loop('robo-'+id,name,speed,24,draw,'Robotik')
    const stamp=(x,y,p)=>sprite(round(x),round(y),p.split('/'))
    const both=draw=>{for(const s of [-1,1])draw(s)}
    function arm(x,y,elbowX,elbowY,u,v){
      line(x,y,elbowX,elbowY);line(elbowX,elbowY,u,v)
      stamp(elbowX-1,elbowY-1,'##/##')
      stamp(u-1,v-1,'.#/#.#/.#')
    }
    function piko(x,y,blink=false){
      stamp(x-5,y,'.....#/.....#/..#######/.#########')
      stamp(x-5,y+4,blink?'###..#..###/.#########':'##..###..##/.#########')
      stamp(x-3,y+6,'.#####/###.###/#######')
    }
    function lumi(x,y){
      stamp(x-5,y,'....###/..#######/.#########/##.......##/##..#.#..##/.#########/...#####/..##.#.##/...#####')
    }
    function feet(x,y,t){
      both(s=>{
        const u=x+2*s+round(2*cos(t)*s)
        line(x+s*2,y,u,y+1)
        line(u,y+2,u+2,y+2)
      })
    }
    function belt(i){
      line(0,base-1,w-1,base-1)
      for(let x=i%4;x<w;x+=4)line(x,base,x+1,base)
    }
    robot('teile','Ersatzteillager',(i,t)=>{
      belt(i)
      for(let j=0;j<3;j++){
        const x=(i*2+j*16)%48-7
        if(j===0)stamp(x,3,'....#/....#/.#######/#########/#..###..#/#########')
        if(j===1)stamp(x,4,'..###/#######/###.###/#######/.#...#')
        if(j===2)stamp(x,4,'##..##/##..##/##..##/##..##/###.###')
      }
      line(cx-4,0,cx+4,0)
      spark(cx,1,1+round(1+cos(3*t)))
    })
    robot('montage','Piko wird gebaut',(i,t)=>{
      const d=round(6*max(0,cos(t)))
      piko(cx,0)
      feet(cx,8,PI/2)
      both(s=>{
        const x=cx+s*(5+d)
        stamp(x-1,6,'###/.#/###/#.#')
        arm(cx+18*s,1,cx+16*s,5,x+s*2,7)
        if(!d)spark(cx+8*s,3,1+i%3)
      })
    })
    robot('auge','Optik online',(i,t)=>{
      stamp(cx-16,0,'...###########################/..#############################/.###.........................###/###...........................###/###...........................###/###...........................###/###...........................###/###...........................###/.###.........................###/..#############################/...###########################')
      const a=i<4?0:i<8?1:i===16?0:2
      both(s=>{
        const x=cx+7*s+round(3*sin(t))
        if(!a)line(x-3,5,x+3,5)
        else stamp(x-3,5-a,a===1?'.#####/#######/.#####':'..###/.##.##/#######/.#####/..###')
      })
    })
    robot('schritt','Pikos erste Schritte',(i,t)=>{
      const x=cx+round(10*sin(t)),y=round(.5+.5*cos(t*4))
      piko(x,y,i===14)
      both(s=>{
        line(x+s*3,7+y,x+s*6,7+y+2*sin(3*t+s))
        const foot=x+s*3+round(2*sin(3*t)*s)
        line(x+s*2,8,foot,base)
        line(foot,base,foot+2,base)
      })
      for(let j=0;j<4;j++)dot(2+11*j,base)
    })
    robot('suche','Pikos Taschenlampe',(_,t)=>{
      piko(9,0)
      feet(9,8,PI/2)
      line(6,7,3,9)
      line(11,7,16,5)
      stamp(14,3,'...##/#####/#####/...##')
      const y=5+4*sin(t)
      for(let k=0;k<4;k++)line(20,5,w-2,y-3+k*2)
    })
    robot('begegnung','Hallo, Lumi!',(i,t)=>{
      const y=round(6*max(0,cos(t)))
      piko(10,0,i===17);feet(10,8,PI/2)
      arm(13,7,16,7,18,4+2*sin(t*3))
      lumi(w-11,y)
      stamp(w-19,8,'#################/#...#.......#...#/#################')
      both(s=>line(w-11+8*s,8,w-11+10*s,6))
      if(!y)spark(cx+2,3,1+i%3)
    })
    robot('geschenk','Ein Blümchen für Lumi',(_,t)=>{
      piko(8,0);feet(8,8,PI/2)
      lumi(w-9,1)
      const x=cx+round(4*cos(t))
      line(11,7,min(x,cx+1),8);line(w-12,7,max(cx-1,x),8)
      line(x,4,x,9);line(x,7,x-3,5)
      stamp(x-3,0,'..###/.##.##/##...##/.##.##/..###')
    })
    robot('duett','Tanz zu zweit',(i,t)=>{
      both(s=>{
        const x=cx+s*(10+round(2*sin(2*t))),y=round(.5+.5*sin(2*t+s))
        if(s<0)piko(x,y)
        else lumi(x,y)
        feet(x,8,2*t)
        both(d=>line(x+d*3,7+y,x+d*6,5+d*3*sin(t*2)))
      })
      stamp(cx-3,1+sin(t*2),'##..##/######/.####/..##')
      spark(cx,8,1+round(1+sin(2*t)))
    })
    robot('koch','Pfannkuchenbot',(i,t)=>{
      const x=cx+6+round(5*cos(t)),y=7-round(6*abs(sin(t)))
      stamp(5,0,'.###.###/#########/..#####/.#######/##..#..##/.#######/...###/..#####/..#.#.#/..#####')
      line(11,7,cx,7)
      stamp(cx-2,7,'#................#/##################/..##############')
      line(x-3,y,x+3,y);if(abs(sin(3*t))>.45)line(x-2,y+1,x+2,y+1)
      smokeJet(w-6,9,i)
    })
    function smokeJet(x,y,i){
      for(let j=0;j<3;j++){
        const u=(i+8*j)%24
        dot(x+sin(u*.5),y-u*.25)
      }
    }
    robot('hund','Robo-Hund',(i,t)=>{
      const x=cx-10+round(3*cos(t))
      stamp(x,1,'.............#..#/.............####/............###.###/###############/##..##..#####/############')
      for(let k=0;k<4;k++){
        const a=x+1+8*floor(k/2),u=a+3*cos(t*3+k*PI)
        line(a,6,u,8);line(u,8,u+1,base-k%2)
      }
      line(x,5,x-4,3+2*sin(3*t))
      stamp(x+16,4,'#...#/#####/#...#')
      for(let j=0;j<3;j++)dot(x-6-j*2,6+i%3)
    })
    robot('spinne','Spinnenroboter',(_,t)=>{
      const x=cx+4*sin(t)
      stamp(x-7,1,'......###/..###########/.##..##.##..##/###############/..###########')
      both(s=>{
        for(let j=0;j<3;j++){
          const a=x+s*(7+4*j),p=3*t+j*2
          line(x+s*5,5,a,3+sin(p))
          line(a,3+sin(p),a+s*3+cos(p),base-round(max(0,2*sin(p))))
        }
      })
    })
    robot('sortieren','Sortiergreifer',(i,t)=>{
      const x=cx-9*cos(t),y=4+2*cos(t*2)
      belt(i)
      arm(cx,0,cx+4*sin(t),1,x,y-1)
      stamp(x-3,y,'#######/#.....#/#.....#')
      stamp(x-2,y+1,'#####/#...#/#####')
      both(s=>stamp(cx+16*s-2,6,'..#/.###/#####'))
    })
    robot('sauger','Staubsauger auf Tour',(i,t)=>{
      const x=round(w*i/24)
      for(let j=0;j<w;j+=3)if(j>x+7)dot(j,base-j%2)
      for(const u of [x,x+w,x-w]){
        stamp(u-7,5,'.....#####/..###########/.#############/##..#######..##/###############/..###########')
        spark(u-11,6,1+i%3)
      }
    })
    robot('saft','Saftomat',(i,t)=>{
      lumi(9,0)
      const x=cx+6,y=4+sin(t)
      arm(12,7,cx-3,3,x-3,y-1)
      stamp(x-2,y-3,'#####/##..##/######/..#')
      stamp(x-4,6,'#.....#/#.....#/.#...#/.#...#/.#####')
      for(let k=0;k<4;k++)if(i>4*k+3)line(x-2,9-k,x,9-k)
      dot(x,5+i%2)
    })
    robot('friseur','Schnittautomat',(_,t)=>{
      piko(7,0);feet(7,8,PI/2)
      const x=cx+round(3*sin(t)),d=round(2*abs(sin(3*t)))
      arm(10,7,14,4,x-2,2)
      both(s=>line(x-2,2-s,x+7,2+s*d))
      stamp(cx+1,4,'..##########/.############/##..######..##/##############/.####....####/..##########/....######')
    })
    robot('zeichner','Zeichenmaschine',(i,t)=>{
      const point=a=>[cx+5+10*cos(a),5+4*sin(a*2)]
      // The ink fades behind the nib, leaving a continuous figure eight.
      for(let j=0;j<76;j++)dot(...point(t-j*PI/48))
      const [x,y]=point(t)
      arm(5,9,10+5*cos(t),2,x,y)
      stamp(1,8,'########/##....##/########')
    })
    robot('sumo','Sumo der Maschinen',(i,t)=>{
      const gap=round(7*max(0,cos(t)))+1
      both(s=>{
        const x=cx+s*(gap+6)
        stamp(x-5,2,'..#######/.#########/#..#####..#/###########/.#########/###########/##.#.#.#.##/###########')
        line(x-5*s,7,x-7*s,9)
      })
      if(gap===1)spark(cx,2,1+i%3)
      line(cx-18,base,cx+18,base)
    })
    robot('fisch','Mechanischer Fisch',(i,t)=>{
      const x=cx-8+4*sin(t),y=1+sin(2*t)
      stamp(x,y,'....#####/.....###/...###########/.###############/##.#.###.####..##/##.#.##...###..###/.###############/...###########/......####')
      for(let j=0;j<6;j++)line(x-j,y+4-j*.6+2*sin(t*3),x-j,y+5+j*.6+2*sin(t*3))
      for(let k=0;k<3;k++)stamp(w-6+sin(t+k),9-(i+k*4)%12,'##/##')
    })
    robot('jongleur','Sechs Hände',(i,t)=>{
      piko(cx,1)
      both(s=>{
        for(let j=0;j<3;j++){
          const x=cx+s*(8+5*j),y=7+sin(t*3+j)
          line(cx+2*s,7,x,y);line(x-1,y,x+1,y)
          const u=(i+j*4)%12/12
          stamp(x-1,y-2-4*sin(PI*u),'##/##')
        }
      })
    })
    robot('ballon','Ballonpumpe',(i,t)=>{
      lumi(8,0)
      const y=4+round(1.5*sin(t*3))
      line(12,7,21,y)
      line(21,y,21,6);line(19,y,23,y)
      stamp(18,6,'#######/#.#.#.#/#.#.#.#/#######')
      line(25,8,cx+11,8)
      const r=1+floor(i/6)
      for(let j=-r;j<=r;j++){
        const d=round(Math.sqrt(r*r-j*j))
        dot(cx+11+j,8-r+d);dot(cx+11+j,8-r-d)
      }
      if(i>21)spark(cx+11,3,3)
    })
    robot('wurf','Präzisionswurf',(i,t)=>{
      piko(7,0)
      const q=i/24,x=14+q*(w-20),y=7-5*sin(q*PI)
      arm(10,7,14,7,14,5-3*sin(t))
      line(w-4,1,w-4,base);line(w-12,6,w-4,6)
      stamp(w-11,7,'#.#.#.#/.#.#.#/..#.#')
      stamp(x-1,y-1,'.#/###/.#')
    })
    robot('garten','Gießroboter',(i,t)=>{
      lumi(8,1)
      arm(12,7,14,3,19,3)
      stamp(cx-3,1,'#####...##/#####..##/########/######')
      for(let j=0;j<5;j++){
        const q=(i+j*5)%12/12
        dot(cx+7+5*q,2+6*q*q)
      }
      const y=7-round(3*abs(sin(t/2)))
      line(cx+12,y,cx+12,base)
      both(s=>line(cx+12,9,cx+12+s*4,y+2))
      stamp(cx+10,y-2,'.###/##.##/.###')
    })
    robot('laden','Ladestation',(i,t)=>{
      const x=8+round(2*sin(t)),a=cx-3
      piko(x,0,i<5)
      line(x+3,7,a,7)
      const pulse=x+3+(a-x-3)*(i%6)/6
      stamp(pulse-1,6,'.#/###/.#')
      stamp(a,3,'###############/#.............###/#.............###/#.............###/#.............###/#.............###/###############')
      const level=min(4,floor(i/4),24-i)
      for(let j=0;j<level;j++)stamp(a+2+j*3,5,'##/##/##')
      if(i>=16&&i<21)spark(a+19,3,1+(i-16)%3)
      else stamp(a+17,2+sin(t*3),'...##/..##/.##/#####/..##/.##/#')
    })
    robot('schub','Raketenstiefel',(i,t)=>{
      const x=cx+round(8*sin(t))
      stamp(x-5,0,'.#########/##..###..##/.#########/....###/#.#######.#/###########/...##.##')
      both(s=>{
        for(let k=0;k<3;k++){
          const a=x+s*(k+1)
          line(a,7,a,7+(i+k)%4)
        }
        for(let j=0;j<3;j++)dot(cx+s*(16+j*2),(i+j*5)%12)
      })
    },8)
    robot('herz','Ein Herz aus Draht',(i,t)=>{
      both(s=>{
        const x=cx+s*(9+3*sin(t))
        arm(cx+19*s,base,cx+15*s,2,x,5)
        line(x,5,cx+s*6,5)
      })
      stamp(cx-6,1,'..###...###/.#...#.#...#/#.....#.....#/#...........#/.#.........#/..#.......#/...#.....#/....#...#/.....#.#/......#')
      if(i%12<8)stamp(cx-3,3,'.##.##/#######/.#####/..###/...#')
    })
  }
})()
