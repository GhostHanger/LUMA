// Animated shipboard scenes and island props.
(() => {
  globalThis.drawPirates=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {round,floor,sin,cos,min,max,abs,PI}=Math
    const pirate=(id,name,paint,speed=7)=>loop('pirat-'+id,name,speed,24,paint,'Piraten')
    const stamp=(x,y,p)=>sprite(x,y,p.split('/'))
    const both=paint=>{for(const s of [-1,1])paint(s)}
    function waves(t){
      for(let x=0;x<w;x++){
        const a=t+x*PI/4
        if(cos(a)<.62)dot(x,h-1-round(.5+.5*sin(a)))
      }
    }
    function gull(x,y,t){
      const k=round(1.3*sin(3*t))
      line(x-2,y+k,x,y);line(x,y,x+2,y+k)
    }
    function glint(x,y,a){spark(x,y,round(1+cos(a)))}

    pirate('flagge','Schwarze Flagge',(i,t)=>{
      const x=cx-14
      line(x-1,0,x-1,h-1);line(x,0,x,h-1)
      const skull=['...#####...','..##.#.##..','...#####...','....#.#....','###.....###','...#####...','###.....###']
      // Cut the emblem in reverse video before bending each strip in the wind.
      for(let j=0;j<28;j++){
        const y=1+round(sin(t-(j>18?j-18:j<8?j-8:0)*.35))
        for(let k=0;k<9;k++){
          const mark=k>0 && k<8 && skull[k-1][j-8]==='#'
          if(mark || k===0 || k===8 || j===27-max(0,3-abs(k-4)))dot(x+j,y+k)
        }
      }
      gull(w-5,4,t);gull(3,2,t+1)
    })
    pirate('papagei','Schiffspapagei',(i,t)=>{
      const x=cx-5,y=round(.5+.5*sin(2*t))
      stamp(x,y,'....#####/...#######/..####.#.####/..########..#/..#######/.#######/#######/##.#.#')
      for(let j=0;j<3;j++)line(x+1,5+j,x-7+j,8+j+sin(t*3))
      for(let j=0;j<3;j++)dot(x+4-j,4+j,0)
      if(i===18)dot(x+6,y+2)
      line(cx-17,9,cx+17,9)
      if(cos(2*t)>.1)stamp(x+15,2+round(sin(t)),'.###/.#.#/.#/##')
      glint(6,3,t*2)
    },6)
    pirate('steuer','Steuerrad',(i,t)=>{
      for(let k=0;k<8;k++){
        const a=k*PI/4+sin(t)*.72
        const u=cx+10*cos(a),v=cy+5*sin(a)
        line(cx,cy,u,v);dot(u+cos(a),v)
      }
      for(let k=0;k<64;k++)dot(cx+7*cos(k*PI/32),cy+3.5*sin(k*PI/32))
      stamp(cx-1,cy-1,'###/#.#/###')
      both(s=>{
        for(let j=0;j<3;j++)dot(cx+s*(15+j),cy+3*sin(t+s+j*.7))
        glint(cx+s*19,cy+3*cos(t+s),2*t+s)
      })
    },6)
    pirate('entern','Enterhaken',(i,t)=>{
      const x=cx+round(13*sin(t)),y=1+round(5*(1-cos(t)**2))
      for(let k=0;k<20;k++){
        const q=k/20
        dot(3+(x-3)*q,h-1-(h-1-y)*q-2*sin(q*PI))
      }
      stamp(x-4,y,'....##/#...#...#/#...#...#/.#..#..#/..#####')
      for(let j=0;j<3;j++){
        line(w-4+j,7,w-4+j,h-1)
        line(1+j,8,1+j,h-1)
      }
      waves(t)
    })
    pirate('kapitaen','Kapitän',(i,t)=>{
      const x=cx-10+round(1.4*cos(t))
      stamp(x,0,'..#.....#####.....#/..#######.#.#######/...#######.#######/....#############/.....#.......#../.....###..#.##/.....####....#/......#.....#/.......#####/......#######/....###########')
      const d=round(2*cos(t*2))
      line(x+10,7,x+5,7+d);line(x+10,7,x+15,7+d)
      if(i%12===3)dot(x+10,5,0)
      both(s=>gull(cx+16*s,4+2*sin(t+s),t+s))
    },6)
    pirate('insel','Palmeninsel',(i,t)=>{
      waves(t)
      for(let j=0;j<4;j++)line(cx-4-j*3,h-4+j,cx+4+j*3,h-4+j)
      for(let k=0;k<2;k++){
        const x=cx-5+11*k,u=x+3-6*k,v=2+k
        line(x,h-4,u,v)
        for(let j=-2;j<=2;j++){
          const q=u+3*j+sin(t*2+k)
          line(u,v,q,v-1);dot(q,v);dot(q+1,v+1)
        }
      }
      gull(4,3,t);gull(w-5,4+sin(t),t+1)
    },6)
    pirate('flasche','Flaschenpost',(i,t)=>{
      const a=.27*sin(t)
      const shape=['...##########','..#..........#','.#....#####...######','#....#....#.........##','#....######...########','.#...........#','..###########']
      const x=cx-11+round(2*cos(t))
      shape.forEach((row,j)=>{
        for(let k=0;k<row.length;k++)if(row[k]==='#')dot(x+k,j+2+round(a*(k-10)))
      })
      glint(cx-16,3,2*t);waves(t)
    },6)
    pirate('saebel','Säbelduell',(i,t)=>{
      const q=round(5+5*sin(t))
      both(s=>{
        const x=cx+s*14,b=7+round(sin(2*t+s))
        line(x+s*3,b+2,x,b);line(x-2*s,b+2,x+2*s,b-2)
        line(x,b,x-s*(7+q),1);line(x,b-1,x-s*(5+q),1)
        glint(cx+s*19,3+round(sin(t*2)),2*t+s)
      })
      if(q>6){
        const y=2+round(2*sin(t))
        spark(cx,y,3)
        both(s=>line(cx+3*s,y,cx+6*s,y-1))
      }
    },7)
    pirate('fass','Rollendes Fass',(i,t)=>{
      const x=cx+round(10*sin(t)),y=cy
      for(let j=0;j<48;j++){
        const a=j*PI/24
        dot(x+6*cos(a),y+4*sin(a))
      }
      const a=2*sin(t)
      for(const k of [-2,0,2])line(x-4*cos(a)-k*sin(a),y-2*sin(a)+k*cos(a),x+4*cos(a)-k*sin(a),y+2*sin(a)+k*cos(a))
      line(1,h-1,w-2,h-1)
      for(let j=0;j<4;j++)dot(x-8-2*j,h-2+sin(t*3+j))
    })
    pirate('ausguck','Krähennest',(i,t)=>{
      const x=cx-5+round(sin(t))
      stamp(x,0,'..#####/.#######/..##.##/...###')
      const y=round(2+2*sin(t))
      line(x+6,2,x+16,y);line(x+16,y-1,x+16,y+1)
      stamp(x-4,4,'################/.##..##..##..##/.##############/..############')
      line(x+3,8,x+3,h-1);line(x+4,8,x+4,h-1)
      both(s=>line(x+3+s*5,7,x+3+s*10,h-1))
      gull(5,3,t+1);glint(x+19,y+1,t*3)
    })
    pirate('kanone','Deckskanone',(i,t)=>{
      const recoil=i<4?3-i:0,x=5-recoil
      stamp(x,3,'..........###/......#######/..##########/#########/..#####/..#####')
      stamp(5,6,'.###...###/#...#.#...#/#.#.#.#.#.#/#...#.#...#/.###...###')
      line(0,h-1,19,h-1)
      if(i<14){
        const q=i/14
        stamp(18+q*(w-20),round(4+q*q*5-3*sin(PI*q)),'##/##')
      }
      for(let j=0;j<4;j++){
        const a=((i+j*2)%24)/24
        if(a<.8)dot(18+13*a,4+2*sin(j*3+4*a)-5*a)
      }
      if(i<4)spark(18,4,3-i)
      for(let k=24;k<w;k++)dot(k,h-2+sin(t*2+k))
    })
    pirate('krake','Klabauterkrake',(i,t)=>{
      stamp(cx-5,1,'...#####/.#########/.#########/###.###.###/###########/.###...###/..#######')
      for(let j=0;j<8;j++){
        const s=j<4?-1:1,u=j%4
        let x=cx+s*3,y=6
        for(let k=1;k<=12;k++){
          const a=cx+s*(3+k*(.8+.2*u)),b=6+(u-1.6)*k*.22+1.5*sin(t*2+u+k*.45)
          line(x,y,a,b);x=a;y=b
        }
      }
      waves(t)
    })
    pirate('wrack','Schiffswrack',(i,t)=>{
      stamp(cx-15,h-7,'...#...........#......####/..###...........#.....####/..#########......##########/..###.#.##........###.#.###/...#######.......#########/....####..........######')
      line(cx-8,h-4,cx-13,1);line(cx+6,h-3,cx+11,1)
      line(cx+5,3,cx+12,5)
      for(let j=0;j<3;j++){
        const q=(i+8*j)%24/24
        dot(cx+round(2*sin(q*9)),h-1-q*h)
      }
      for(let x=0;x<w;x+=2)dot(x,h-1)
      // A shoal darts through the wreck, with a large fish bringing up the rear.
      for(let j=0;j<3;j++){
        const x=round(i*w/24)-j*8,y=1+j%2+round(sin(t*2+j))
        for(const u of [x-w,x,x+w]){
          for(let d=0;d<3;d++)for(let k=0;k<6;k++)dot(u+k,y+d,0)
          stamp(u,y,j===2?'#..##/####.#/#..##':'#.##/.####/#.##')
        }
      }
    },6)
    pirate('beutel','Dublonen',(i,t)=>{
      stamp(cx-14,0,'..#####/...###/...###/..#####/.#######/###...###/####.####/###...###/#########/.#######')
      for(let j=0;j<3;j++){
        const q=(i+j*8)%24/24,x=cx-5+q*19,y=7-5*sin(PI*q)
        const r=round(1.6*abs(cos(t*2+j)))
        line(x-r,y-1,x+r,y-1);line(x-r,y+1,x+r,y+1);both(s=>dot(x+s*r,y))
      }
      for(let j=0;j<3;j++)line(cx+10,h-1-j,cx+18-j,h-1-j)
      glint(cx+16,3,t*3);glint(cx-18,5+round(2*cos(t)),t*2)
    })
    pirate('matte','Hängematte',(i,t)=>{
      const sag=round(2+cos(t*2))
      both(s=>line(cx+16*s,0,cx+16*s,h-1))
      for(let j=-15;j<=15;j++){
        const v=1-(j/15)**2
        dot(cx+j,3+(sag+2)*v);dot(cx+j,3+(sag+3)*v)
      }
      stamp(cx-10,sag+1,'.###/####..###..##/.###########')
      stamp(cx+4+round(3*sin(t)),round(1+cos(2*t)),'###/.#/###')
      gull(cx+10,3,t);waves(t)
    },6)
    pirate('sirene','Meerjungfrau',(i,t)=>{
      const x=cx-7+round(2*sin(t))
      stamp(x-5,0,'...######/..####..##/.####....#/#.###..###/..###..##/.#########/#....#######/.......#######')
      const y=5+round(2*cos(2*t))
      line(x+8,7,x+17,y);line(x+6,6,x+16,y)
      line(x+17,y,x+19,y-3);line(x+17,y,x+22,y-1)
      line(x+17,y,x+21,y+2)
      waves(t);glint(4,3,t*2)
    })
  }
})()
