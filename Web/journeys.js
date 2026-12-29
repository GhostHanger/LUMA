// Short trips for a monochrome badge. Each pair of opening reels has four shots.
(() => {
  globalThis.drawJourneys=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {round,floor,sin,cos,abs,min,max,PI}=Math
    const base=h-1,tau=2*PI
    const pack=(category,prefix)=>(id,name,draw,speed=7)=>loop(prefix+'-'+id,name,speed,24,draw,category)
    const stamp=(x,y,rows)=>sprite(round(x),round(y),rows.split('/'))
    const both=draw=>{for(const side of [-1,1])draw(side)}
    const along=(x,y,r,a)=>line(x,y,x+r*cos(a),y+r*sin(a))
    const path=(...p)=>{for(let k=2;k<p.length;k+=2)line(p[k-2],p[k-1],p[k],p[k+1])}
    const frame=(x,y,r,b)=>path(x,y,r,y,r,b,x,b,x,y)
    function box(x,y,r,b,v=1){
      for(let j=round(y);j<=round(b);j++)for(let u=round(x);u<=round(r);u++)dot(u,j,v)
    }
    function oval(x,y,rx,ry=rx){
      const n=8*max(2,rx,ry)
      for(let j=0;j<n;j++)dot(x+rx*cos(tau*j/n),y+ry*sin(tau*j/n))
    }
    function twinkle(i,...pairs){
      for(let j=0;j<pairs.length;j+=2)spark(pairs[j],pairs[j+1],1+Number((i+j*5)%12<3))
    }
    function wheels(x,y,t,r=3){
      oval(x,y,r)
      for(let j=0;j<4;j++)along(x,y,r-1,t+j*PI/2)
    }
    function posts(i,y){
      line(0,y,w-1,y)
      for(let x=-i%4;x<w;x+=4)line(x,y+1,x+1,y+1)
    }
    function smoke(i,x,y){
      for(let k=0;k<3;k++){
        const d=(i+8*k)%24/24
        dot(x+sin(d*9+k),y-d*6)
        if(d>.5)dot(x+1+sin(d*9+k),y-d*6)
      }
    }

    // Eisenbahn · departure and the overnight freight service
    const train=pack('Eisenbahn','bahn')
    train('ticket','Fahrkarte entwerten',(i,t)=>{
      const x=cx-13+round(3*sin(t)),p=cx+8
      frame(x,2,x+26,10)
      for(let j=2;j<=10;j+=2)dot(x+18,j)
      stamp(x+2,4,'..###/######/#.#.##/######/.#..#')
      for(let j=4;j<=8;j+=2)line(x+10,j,x+15,j)
      const y=round(4*max(0,-cos(t)))
      box(p-3,0,p+3,y);box(p-1,y+1,p+1,y+2)
      if(i>=11)oval(x+21,6,1)
      if(y>2)both(s=>line(p+5*s,4,p+7*s,3))
    })
    train('uhr','Bahnhofsuhr',(i,t)=>{
      // A passing commuter train sweeps behind the platform clock.
      both(s=>{
        line(cx+7*s,0,cx+20*s,0)
        line(cx+17*s,1,cx+17*s,base)
        line(cx+8*s,base,cx+20*s,base)
        for(let j=8;j<21;j++){
          const x=cx+j*s
          dot(x,3);dot(x,8)
          if((x+2*i+48)%6<3)line(x,5,x,6)
        }
      })
      oval(cx,cy,5);along(cx,cy,4,t-PI/2);along(cx,cy,3,-2.5+t/12)
    },6)
    train('signal','Freie Fahrt',(i,t)=>{
      const x=cx-5,a=PI/4*min(1,max(0,.5-cos(t)))
      line(x,2,x,base);line(x+1,2,x+1,base)
      for(let j=0;j<2;j++)along(x,7+j,11,-a)
      stamp(x-6,0,'.###/#####/#...#/#...#/#####/#...#/#...#/#####/..#/..#/..#')
      box(x-4,a>.5?5:2,x-3,a>.5?6:3)
      posts(i,base-1)
      if(a>.5)spark(cx+12,3,1+i%3)
    })
    train('schnellzug','Blitzexpress',(i,t)=>{
      const x=cx-17+round(2*sin(t))
      stamp(x,3,'########################/###########################/##..##..##..##..##..####...###/#########################......##/####################################/..###...........###.......###')
      posts(i*2,base-1)
      for(let j=0;j<4;j++){
        const u=(w*2-2*i+j*13)%w
        line(u,1-j%2,u+3+j,1-j%2)
      }
    },8)
    train('erz','Erzverladung',(i,t)=>{
      // The next empty wagon enters while the loaded wagon leaves.
      const advance=round(24*(.5-.5*cos(PI*max(0,i-15)/9)))
      posts(0,base-1)
      for(let j=-1;j<=1;j++){
        const x=cx+j*24+advance
        stamp(x-9,5,'###################/.##.............##/..###############/...###.......###')
        const amount=j>0?6:j<0?0:min(6,floor(i/2))
        for(let k=-amount;k<=amount;k++)line(x+k,5-floor((amount-abs(k))*.52),x+k,6)
      }
      stamp(cx-6,0,'#############/.###########/....##.##')
      if(i<14)for(let j=0;j<3;j++)dot(cx+j-1,2+(i+j)%3)
      both(s=>{line(cx+15*s,0,cx+15*s,4);line(cx+15*s,1,cx+10*s,0)})
    })
    train('rangieren','Rangierlok',(i,t)=>{
      const x=round(6-5*cos(t))
      stamp(x,1,'#######/.#####/.#...#.......##/.#...##########/.##############/################/#################/.###.......###')
      stamp(cx+7,3,'#############/#.#.#.#.#.#.#/#############/#############/#############/.##.......##')
      line(x+15,7,x+18,7);line(cx+5,7,cx+7,7)
      if(i>=11&&i<16)spark(cx+5,5,2)
      posts(0,base-1)
    })
    train('viadukt','Brückenfahrt',(i,t)=>{
      const x=round((w+27)*i/24)-27
      stamp(x,0,'....................###..##/#########.#########.#######/#.#.#.#.#.#.#.#.#.#.#.#.####/############################')
      line(0,4,w-1,4)
      for(let k=0;k<=w+6;k+=9)stamp(k-4,5,'##########/###....###/##......##/#........#/#........#/#........#/#........#')
      if(x+25<w)dot(x+23,0)
    })
    train('depot','Lokschuppen',(i,t)=>{
      const a=round(6*(1-cos(t))/2)
      path(cx-12,3,cx,0,cx+12,3,cx+12,base,cx-12,base,cx-12,3)
      line(cx-13,3,cx+13,3)
      stamp(cx-4,4,'.#######/##..#..##/##..#..##/#########/#.#####.#/.##...##')
      both(s=>{
        const x=cx+s*a
        box(min(x,cx+10*s),4,max(x,cx+10*s),base-1,0)
        frame(x,4,cx+10*s,base-1);line(x,4,cx+10*s,base-1)
      })
      twinkle(i,3,3,w-4,2,7,7,w-7,8)
    },6)
    train('schranke','Bahnübergang',(i,t)=>{
      stamp(3,0,'#...#/.#.#/..#/.#.#/#...#/..#/..#/..#/..#/..#/..#')
      const a=-.72*min(1,max(0,.6-cos(t)))
      for(let k=0;k<15;k++)if(k%4!==3){
        const x=cx-11+k*cos(a),y=8+k*sin(a)
        dot(x,y);dot(x,y-1)
      }
      stamp(cx-13,5,'#####/#...#/#####/.###/.###')
      if(i%6<3)dot(cx-11,6)
      for(let k=0;k<4;k++)line(cx+9+3*k,base,cx+11+3*k,base-5)
    })
    train('puffer','Federpuffer',(_,t)=>{
      const gap=round(4-4*cos(t))
      both(s=>{
        const a=cx+s*gap
        box(min(a,a+s*2),1,max(a,a+s*2),base-1)
        for(let j=0;j<=8;j++)line(a+s*(2+j),3+4*(j%2),a+s*(3+j),7-4*(j%2))
        frame(a+11*s,2,a+17*s,8)
        line(a+s*11,5,cx+s*21,5)
        if(!gap)line(cx+s*4,2,cx+s*6,0)
      })
    })
    train('draisine','Hebeldraisine',(i,t)=>{
      const a=.52*sin(2*t)
      posts(i,base-1)
      line(cx-10,6,cx+10,6);line(cx,2,cx,6)
      both(s=>{
        oval(cx+s*7,7,1)
        const x=cx+s*7,y=3+s*4*a
        line(cx,3,x,y)
        const u=cx+s*10
        line(u,6,u,3);line(u,3,x,y)
        stamp(u-1,round(1+s*a),'##/##')
      })
    })
    train('schiene','Blick vom Führerstand',(i,t)=>{
      const bend=4*sin(t)
      for(let j=0;j<6;j++){
        const u=((i+4*j)%24/24)**2,y=2+h*u,x=cx+bend*(1-u)
        line(x-2-15*u,y,x+2+15*u,y)
      }
      both(s=>{
        line(cx+bend+s,2,cx+12*s,base)
        const u=(i%12/12)**2
        line(cx+s*(6+17*u),2+u*7,cx+s*(6+17*u),1-u*5)
      })
    },8)
    train('raeder','Kuppelstange',(_,t)=>{
      for(let j=-1;j<=1;j++)wheels(cx+12*j,5,t,4)
      const x=cx+2*cos(t),y=5+2*sin(t)
      line(x-12,y,x+12,y)
      line(x-12,y+1,x+12,y+1)
      line(3,base,w-4,base)
    })
    train('strom','Stromabnehmer',(i,t)=>{
      const y=1+round(sin(t))
      line(0,y,w-1,y);line(cx-8,y+1,cx+8,y+1)
      path(cx,y+1,cx+6,5,cx,9,cx-6,5,cx,y+1)
      box(cx-14,9,cx+14,base)
      for(let k=0;k<4;k++){
        const d=(i+k*3)%12
        if(d<9)dot(cx-7-d,y+1+(k+1)*sin(PI*d/9))
      }
      spark(cx-7,y+1,1+i%3)
    },8)
    train('schwebebahn','Schwebebahn',(i,t)=>{
      line(0,0,w-1,0)
      for(let x=-i%6;x<w;x+=6)line(x,1,x+2,1)
      const x=cx-13+round(2*sin(t))
      stamp(x,1,'.....##............##/.....##............##/..#######################/.#########################/##...#...#...#...#...#...#/##...#...#...#...#...#...#/##########################/.########################')
      for(let x=-i%12;x<w;x+=12)stamp(x,base-1,'..##/######')
    })
    train('fenster','Am Zugfenster',(i,t)=>{
      frame(cx-13,0,cx+13,base)
      both(s=>line(cx+s*12,1,cx+s*12,base-1))
      for(let j=0;j<2;j++){
        const x=cx+10-((i+j*12)%24)
        stamp(x-2,3+j*2,'..#/.###/#####/..#')
      }
      box(0,1,cx-14,base,0);box(cx+14,1,w-1,base,0)
      line(cx-13,0,cx-13,base);line(cx+13,0,cx+13,base)
      stamp(1,3,'###/###/###/.##/.######/.######/.#/..#')
    })
    train('ansage','Bahnsteigansage',(i,t)=>{
      stamp(4,1,'..........#/........###/......#####/###########/###########/###########/......#####/........###/..........#')
      for(let j=0;j<3;j++){
        const r=(i+j*8)%24
        if(r<21)path(17+r,4-.2*r,19+r,5,17+r,6+.2*r)
      }
    })
    train('zahnrad','Zahnradbahn',(i,t)=>{
      const x=cx-8+round(4*sin(t)),y=round(4-sin(t))
      stamp(x,y-3,'##########/.##..##..#######/.##..##..#..##.#/.###############/.############/..#######/..###')
      for(let u=0;u<w;u++){
        const v=base+3-u*.25
        dot(u,v);if((u+i)%3===0)dot(u,v+1)
      }
    })
    train('tunnel','Tunnelröhren',(i,t)=>{
      for(let j=0;j<3;j++){
        const d=((i+8*j)%24)/24,r=2+21*d*d
        path(cx-r,base,cx-r,6-r*.3,cx-r*.6,5-r*.5,cx+r*.6,5-r*.5,cx+r,6-r*.3,cx+r,base)
      }
      both(s=>line(cx+s,6,cx+8*s,base))
    },8)
    train('pflug','Schneepfluglok',(i,t)=>{
      stamp(cx-17,1,'#########/.##...###/.##...##########/.##...##########..#/.###############..##/#######################/..###.....###.....######/..###.....###...##########')
      for(let k=0;k<9;k++){
        const d=(i+k*5)%12/12
        dot(cx+7+12*d,base-2-(4+k%4)*sin(PI*d))
      }
      posts(i,base-1)
    })
    train('stopfen','Gleisstopfer',(i,t)=>{
      posts(i,base-1)
      const shift=round(4*sin(t))
      stamp(cx-15+shift,0,'########...##########...######/#..#..##...##..##..##...#.#..#/#..#..##...##..##..##...#.#..#/##############################/##############################/.##...##...............##..##/.##...##...............##..##')
      both(s=>{
        const a=cx+shift+s*4,y=7+round(1.5*sin(t*2+s*.5))
        line(a,4,a,y);line(a+s,4,a+s,y)
        line(a,y,cx+shift+s*2,y+1)
        dot(a+s*2,y+1+i%2)
        if(y>7)dot(a+s*3,6+i%3)
      })
    })
    train('drehscheibe','Lokdrehscheibe',(_,t)=>{
      oval(cx,5,10,5)
      for(const s of [-1,1]){
        for(const y of [2,8])line(cx+s*9,y,cx+s*18,y+s)
        const x=9*cos(t),y=4*sin(t)
        line(cx-x-s*sin(t),5-y+s*cos(t),cx+x-s*sin(t),5+y+s*cos(t))
      }
    },6)
    train('feuer','Feuerbüchse',(i,t)=>{
      frame(cx-12,0,cx+12,base);frame(cx-10,1,cx+10,base-1)
      for(let x=-8;x<=8;x++){
        const y=7+sin(t*3+x)*1.5-abs(cos(t+x*1.6))*3
        line(cx+x,base-3,cx+x+sin(t*2+x),y)
        if((x+i)%3===0)dot(cx+x,base-2)
      }
      both(s=>stamp(cx+16*s-1,3,'###/#.#/###/#.#/###'))
    })
    train('weiche','Weichenstellung',i=>{
      // The switch alternately routes arriving trains onto the two tracks.
      const side=i<12?-1:1
      both(s=>{
        for(const y of [4,6]){
          line(0,y,cx-7,y)
          path(cx-1,y+s*2,cx+3,y+s*3,w-1,y+s*3)
          if(s===side)line(cx-7,y,cx-1,y+s*2)
        }
        for(let x=cx+5;x<w;x+=4)line(x,4+s*3,x,6+s*3)
      })
      for(let x=2;x<cx-7;x+=4)line(x,4,x,6)
      const x=round((w+10)*(i%12)/12)-5
      const y=5+side*round(3*max(0,min(1,(x-cx+7)/10)))
      box(x-5,y-2,x+5,y+2,0)
      stamp(x-5,y-1,'##########/#..##..####/##########')
      const a=cx-14
      line(a,1,a+5,1+side)
      stamp(a+4,1+side,'###')
    })
    train('magnet','Magnetschwebebahn',(i,t)=>{
      const y=1+round(sin(t))
      stamp(cx-16,y,'......##################/...#########################/..##...##...##...##...##...##/###############################/..##########################')
      for(let j=0;j<7;j++){
        const x=cx-12+j*4
        if((i+j)%3)line(x,6+y,x+1,6+y)
      }
      line(0,base-1,w-1,base-1)
      for(let j=0;j<w;j++)if((j+i)%6<3)dot(j,base)
    })

    // Stadtleben · getting to work and a little tour of Berlin
    const city=pack('Stadtleben','stadt')
    function walk(x,y,t){
      stamp(x-1,y,'##/##/.#/.#/.#')
      both(s=>{
        line(x,y+4,x+2*s*sin(t),y+6)
        line(x,y+2,x+2*s*cos(t),y+4)
      })
    }
    function skyline(i,left=0,right=w-1,floorY=base){
      for(let x=left;x<right-3;x+=5){
        const y=floorY-3-(x*7%5+floor(x/5))%6
        frame(x,y,x+4,floorY)
        for(let j=y+2;j<floorY;j+=2)dot(x+1+2*Number((j+x+floor(i/6))%3===0),j)
      }
    }
    city('wecker','Wecker klingelt',(i,t)=>{
      const x=cx+round(1.2*sin(4*t))
      oval(x,6,4);line(x,6,x,3);along(x,6,2,t)
      both(s=>{
        stamp(x+s*5-2,0,'.###/#####')
        line(x+s*3,9,x+s*5,base)
        const r=x+s*(10+i%4)
        path(r,2,r+s*2,4,r,6)
        line(r+s*3,1,r+s*6,0)
        line(r+s*3,7,r+s*6,9)
      })
    },8)
    city('espresso','Espressomaschine',(i,t)=>{
      stamp(cx-12,0,'######################/##...####..########.##/######################/###......######/###.......####/###/###/###/###/#######################/#######################')
      const travel=round(5*(.5+.5*cos(t)))
      stamp(cx-4+travel,6,'#.......####/##.....##..#/.#######.##')
      if(i>4&&i<17)for(let x=0;x<2;x++)dot(cx-1+x*2,4+(i+x)%3)
      if(i>10)line(cx-2+travel,7,cx+2+travel,7)
      smoke(i,cx+3+travel,5)
      spark(cx+16,4,1+round(1+sin(t)))
    })
    city('bus','Linienbus',(i,t)=>{
      const x=round(cx-14+3*sin(t))
      stamp(x,1,'.######################/########################/##..#..#..#..#..##..#..#/##..#..#..#..#..##..#...#/##################..#####/#.################..###.#/#########################/..##..........##.....##')
      for(let j=0;j<w;j++)if((j+i*2)%8<5)dot(j,base)
      line(x+24,6,x+28+i%3,7)
    })
    city('kopierer','Kopierer',(i,t)=>{
      const x=cx-13,a=round(8*(1-cos(t)))
      stamp(x,0,'####################/##................##/####################/#.##.############..#/####################/##................##/####################/#..................#/####################/..##............##')
      box(x+2+a,1,x+3+a,1)
      // A complete, printed sheet slides out and falls into the tray.
      const right=x+19+min(11,max(0,i-3)),left=max(x+20,right-9)
      const y=4+max(0,i-15)
      if(right>=left){
        frame(left,y,right,y+4)
        if(right-left>4)line(left+2,y+2,right-2,y+2)
      }
      line(x+20,base,x+33,base)
      if(i%6<3)dot(x+18,3)
    })
    city('fernsehturm','Alex bei Nacht',(i,t)=>{
      skyline(i,0,cx-7);skyline(i,cx+8,w-1)
      stamp(cx-4,0,'....#/....#/..#####/.#######/#########/.#######/...###/...###/...###/...###/..#####/..#####')
      for(let j=-2;j<=2;j++)dot(cx+j,4,Number((i+j)%4===0))
      both(s=>line(cx+s*2,7,cx+s*3,base))
      twinkle(i,3,2,w-5,1,cx+6,2,cx-8,4)
      const x=round(w+3-i*(w+8)/24)
      if(abs(x-cx)>7)stamp(x-3,2,'..###/######')
    },6)
    city('tor','Brandenburger Tor',(i,t)=>{
      const x=cx-14
      stamp(cx-5,0,'##.#.#.#.##/.#########')
      line(x,2,x+28,2);line(x-1,3,x+29,3);line(x+1,4,x+27,4)
      for(const d of [1,6,11,16,21,26]){
        box(x+d,5,x+d+1,base-1)
        if((floor(i/2)+d)%6===0)line(x+d+2,6,x+d+2,base-1)
      }
      line(x-3,base,x+31,base)
      // Searchlights fan out from the two corners of the square.
      both(s=>{
        const foot=cx+17*s,tip=foot+s*round(4*sin(t+s*.3)-2)
        line(foot,base-1,tip,0)
        line(foot,base-1,tip+s*2,0)
        stamp(foot-1,base-1,'###/###')
      })
    },6)
    city('currywurst','Currywurst',(i,t)=>{
      stamp(cx-16,5,'..#####.#####.#####.#####.####/ .#####.#####.#####.#####.#####/..#####.#####.#####.#####.####/#################################/.###############################/...###########################')
      const x=cx+round(10*sin(t))
      stamp(x-3,0,'#######/#######/..###')
      for(let j=0;j<4;j++)dot(x+j-2,3+(j+i)%3)
      smoke(i,4,7)
    })
    city('oberbaum','Oberbaumbrücke',(i,t)=>{
      both(s=>{
        stamp(cx+s*13-3,0,'...#/..###/.#####/#######/.#.#.#/.#####/.#.#.#/.#####/.#####')
        path(cx+9*s,7,cx+7*s,5,cx+4*s,5,cx+s,7)
      })
      line(0,4,w-1,4);line(0,3,w-1,3)
      const x=round(i*(w+8)/24)-8
      stamp(x,7,'..##/########/.######')
      for(let j=0;j<w;j++)if(sin(j*.9+t*2)>.12)dot(j,base)
    })
    city('zebra','Zebrastreifen',(i,t)=>{
      for(let k=0;k<8;k++)line(5*k+2,base,5*k+6,base-3)
      walk(i*2-1,0,t*4)
      stamp(w-8,0,'..###/.#...#/#..#..#/.#...#/..###/...#/...#')
    })
    city('ampel','Ampelmännchen',(i,t)=>{
      frame(cx-8,0,cx+8,base)
      if(i<10||i>=22)stamp(cx-5,1,'....###/...#####/....###/###########/....###/....###/....#.#/....#.#/...##.##')
      else walk(cx-5+round((i-10)*.75),2,t*4)
      both(s=>{
        const x=cx+13*s
        line(x,1,x,base)
        const lamp=i<6||i>=22?1:i<10||i>=20?4:7
        box(x-1,lamp,x+1,lamp+1)
        const n=min(9,i,24-i)
        line(x+s*4,base-n,x+s*4,base);dot(x+s*5,base-n)
      })
    },6)
    city('roller','Tretroller',(i,t)=>{
      const x=cx-3+round(4*sin(t)),a=max(0,sin(2*t))
      oval(x-6,9,1);oval(x+7,9,1)
      path(x-5,9,x+5,9,x+7,8,x+6,3,x+4,3)
      stamp(x,0,'###/###/.#/.#/#/#')
      line(x+1,3,x+6,4);line(x,5,x-1,9)
      line(x,5,x-4-4*a,9-3*a)
      posts(i,base)
    })
    city('rolltreppe','Rolltreppe',(i,t)=>{
      for(let x=0;x<w;x++){
        const y=base-max(0,min(6,floor((x-cx+9+(i%3))/3)))
        dot(x,y);dot(x,y-4)
      }
      for(let j=0;j<2;j++){
        const x=(i*2+j*24)%48
        walk(x,min(base-6,max(-2,base-6-floor((x-cx+9)/3))),0)
      }
    })
    city('skyline','Großstadtlichter',(i,t)=>{
      skyline(i)
      const x=round(w*i/24)
      for(let j=0;j<4;j++)dot(x-j,1+j*.3)
      for(let j=0;j<5;j++)dot((8*j+i)%w,base-1)
    },6)
    city('brunnen','Stadtbrunnen',(i,t)=>{
      line(cx,3,cx,base)
      for(let k=0;k<2;k++){
        const y=3+k*4
        line(cx-4-5*k,y,cx+4+5*k,y)
        line(cx-2-4*k,y+1,cx+2+4*k,y+1)
        both(s=>{
          for(let j=0;j<3;j++){
            const q=(i+j*6)%24/24
            dot(cx+s*(3+k*5+5*q),y-1+q*4-2*sin(q*PI))
          }
        })
      }
      line(cx-15,base,cx+15,base)
      both(s=>dot(cx+s*2,1+sin(t*3+s)))
    })
    city('post','Briefkasten',(i,t)=>{
      const y=round(5*(1-cos(t))/2)
      stamp(cx-6,y,'#############/#.#.......#.#/#...#...#...#/#.....#.....#/#...........#/#############')
      box(cx-10,5,cx+10,base,0);frame(cx-10,5,cx+10,base)
      line(cx-8,6,cx+8,6)
      stamp(cx-3,7,'#######/#.....#/#######')
      if(y>3)both(s=>spark(cx+s*15,4,1+i%3))
    })
    city('schaukel','Schaukel im Park',(_,t)=>{
      line(cx-17,0,cx+17,0)
      both(s=>{
        line(cx+15*s,0,cx+19*s,base)
        line(cx+15*s,0,cx+11*s,base)
      })
      const x=cx+8*sin(t),y=8-3*sin(t)**2
      both(s=>line(cx+3*s,0,x+s*3,y))
      line(x-4,y,x+4,y);stamp(x-1,y-4,'##/##/##/##/###/..#')
    })
    city('wagen','Einkaufswagen',(i,t)=>{
      stamp(cx-13,1,'####/...#....###....###/...#...#####..#####/....###################/....#..#..#..#..#..#.#/....################# /.....#..#..#..#..#.#/.....###############/.......##........##')
      const y=round(3-4*abs(cos(t)))
      stamp(cx,y,'####/#..#/####')
      for(let x=0;x<w;x++)if((x+i)%6<3)dot(x,base)
    })
    city('rad','Auf einem Rad',(i,t)=>{
      const a=3+round(2*cos(t)),x=cx+round(3*sin(t))
      wheels(x-6,base-3,2*t)
      wheels(x+6,base-3-a,t)
      path(x+6,base-3-a,x,base-3,x-6,base-3,x-3,base-7,x,base-3,x+5,base-5-a)
      stamp(x-5,0,'##/##/.#/.##')
      line(x-3,3,x+5,base-5-a)
      line(x-3,3,x+cos(t*3),base-3+sin(t*3))
    })
    city('spray','Sprühdose',(i,t)=>{
      stamp(3,0,'..###/..###/.#####/#######/#.....#/#..#..#/#.###.#/#..#..#/#.....#/#######/#######')
      for(let d=0;d<12;d++){
        const p=(d+2*i)%12
        dot(7+p,1+(d%3)*p*.24)
      }
      const art=['#.....#..###..##','#.....#...#...##','#.....#...#...##','#######...#...##','#.....#...#','#.....#..###..##']
      const drift=max(0,i-18)
      sprite(cx+drift*4,3,art.map(row=>row.slice(0,min(i,16))))
    })
    city('taxi','Taxi frei',(i,t)=>{
      const x=cx-13+round(3*sin(t))
      stamp(x,1,'..........#####/.....############/....##....##....##/...##.....##.....##/.#######################/##.#.#.#.#.#.#.#.#.#.###/#########################/..###.............###/..###.............###')
      if(i%6<3)box(x+11,1,x+13,1,0)
      both(s=>line(cx+s*16,6,cx+s*(17+i%4),7))
      for(let j=0;j<w;j++)if((j+i*2)%12<6)dot(j,base)
    })
    city('drehtuer','Drehtür',(i,t)=>{
      frame(cx-10,0,cx+10,base)
      for(let j=0;j<3;j++){
        const a=t+j*tau/3,x=cx+9*cos(a)
        line(x,1+sin(a),x,base-1+sin(a))
        line(cx,2,x,1+sin(a));line(cx,base-2,x,base-1+sin(a))
      }
      walk((i*2)%48,base-6,4*t)
    })
    city('waschsalon','Waschsalon',(i,t)=>{
      for(let j=-1;j<=1;j++){
        const x=cx+14*j
        frame(x-6,0,x+6,base);line(x-5,2,x+5,2)
        dot(x-4,1);dot(x+4,1)
        oval(x,6,4,3)
        const a=(j===0?-2:1)*t+j
        for(let k=0;k<4;k++)stamp(x-1+2*cos(a+.5*k),6+sin(a+.5*k),'###/##')
      }
    })
    city('aufzug','Im Aufzug',(_,t)=>{
      const d=round(6*(1-cos(t)))
      frame(cx-13,0,cx+13,base)
      walk(cx,3,0)
      both(s=>{
        const x=cx+s*d
        box(min(x,cx+s*11),1,max(x,cx+s*11),base-1,0)
        line(x,1,x,base-1);line(x,1,cx+s*11,base-1)
        stamp(cx+17*s-2,3,sin(t)>0?'..#/.###/#####/..#/..#':'..#/..#/#####/.###/..#')
      })
    })
    city('fenster','Fensterputzer',(i,t)=>{
      for(let x=cx-17;x<=cx+17;x+=8)frame(x,0,x+7,base)
      const x=cx+1,y=5+3*cos(t)
      line(x-6,0,x-6,y+2);line(x+6,0,x+6,y+2)
      line(x-7,y+2,x+7,y+2)
      stamp(x-2,y-2,'##/##/.#/.##')
      const p=x+3+2*sin(3*t)
      line(x-1,y,p,y-1);line(p,y-3,p,y)
      spark(x-12,4,1+i%3)
    })
    city('uhrturm','Glockenspiel',(i,t)=>{
      stamp(cx-9,0,'.........#/.......#####/.....#########/..###############/###################')
      for(let j=-1;j<=1;j++){
        const x=cx+6*j,a=round(1.4*sin(3*t+j))
        line(x,4,x+a,6)
        stamp(x+a-2,6,'..#/.###/.###/#####')
        dot(x+2*a,base)
      }
      both(s=>path(cx+13*s,4,cx+(14+i%3)*s,6,cx+13*s,8))
    })

    // Hafen · out past the bascule bridge and back with a catch
    const port=pack('Hafen','hafen')
    function ripples(t,y=base){
      for(let x=0;x<w;x++)if(cos(x*.84+2*t)>.05)dot(x,y)
    }
    function gull(x,y,t){
      both(s=>path(x,y,x+2*s,y+sin(t)*2,x+s*4,y+sin(t)))
    }
    function fish(x,y){
      stamp(x,y,'#...###/##.###.##/##########/##.######/#...###')
    }
    function ship(x,y){
      stamp(x,y,'..##/..##/.#####/.#.#.#..####.####/.#####..####.####/#####################/.###################/..################')
    }
    port('kran','Containerbrücke',(_,t)=>{
      const x=cx+10*sin(t),y=3+round(1-cos(t*2))
      frame(4,0,w-5,1)
      both(s=>{
        const u=cx+15*s
        line(u,1,u,base);line(u,1,u+4*s,base)
        line(x+s*3,1,x+s*3,y)
      })
      stamp(x-5,y,'###########/#.#.#.#.#.#/#.#.#.#.#.#/###########')
      frame(0,base-3,10,base);frame(w-11,base-3,w-1,base)
    })
    port('frachter','Containerriese',(i,t)=>{
      const x=cx-15+round(4*sin(t))
      stamp(x,1,'...##/..#####/..#.#.#...#####.#####/.#######..#####.#####/.#.#.#.#..#####.#####.#####/.#######..#####.#####.#####..##/################################/.#############################/..##########################')
      for(let j=0;j<3;j++)dot(x-2-j,1+(i+j)%2)
      ripples(t)
    })
    port('bruecke','Klappbrücke',(_,t)=>{
      const a=.8*(1-cos(t))/2
      both(s=>{
        const x=cx+12*s
        line(x,7,x,base);line(x,7,x+s*11,7)
        for(let j=0;j<2;j++)line(x,7-j,x-12*s*cos(a),7-j-10*sin(a))
        stamp(x+s*3-2,2,'.###/#####/#.#.#/#####')
      })
      if(a>.36)stamp(cx-4,9-round(4*a),'...##/..####/#########/.#######')
      ripples(t)
    })
    port('see','Raus auf die Elbe',(i,t)=>{
      ship(round((w+21)*i/24)-21,2)
      gull(8,2,2*t)
      stamp(w-8,5,'..#/..#/.###/#####')
      if(i%8<4)spark(w-6,3,2)
      ripples(t)
    })
    port('kutter','Krabbenkutter',(i,t)=>{
      const x=cx-10+round(3*sin(t)),y=round(.5+.5*cos(t*2))
      stamp(x,y,'..........#/..........#/....###...#/...#####..#/...#.#.#..#/.#######..#.........#/#####################/.##################/...##############')
      both(s=>{
        line(x+10,y+1,x+10+s*10,3+sin(t+s))
        line(x+10+s*10,3+sin(t+s),x+10+s*12,8)
      })
      ripples(t)
    })
    port('angel','Am Fischhaken',(_,t)=>{
      const x=cx+4+round(3*sin(t)),y=round(2-2*cos(t))
      path(1,base,6,4,14,1,x,0,x,3+y)
      stamp(x-3,3+y,'...#/#..#/.##')
      fish(x-14+round(4*cos(t)),5+sin(t))
      ripples(t)
    })
    port('netz','Netz einholen',(i,t)=>{
      const y=round(2+2*cos(t))
      both(s=>{
        line(cx+14*s,0,cx+8*s,y+2)
        line(cx+8*s,y+2,cx+4*s,y+6)
      })
      line(cx-8,y+2,cx+8,y+2)
      for(let j=-4;j<=4;j+=2){
        line(cx+j-3,y+2,cx+j,y+6)
        line(cx+j+3,y+2,cx+j,y+6)
      }
      line(cx-4,y+6,cx+4,y+6)
      if(y<3)stamp(cx-4,y-1,'#..####/####..##/#..####')
      ripples(t)
    })
    port('fischmarkt','Hamburger Fischmarkt',(i,t)=>{
      line(4,0,w-5,0)
      for(let x=5;x<w-5;x+=4)box(x,1,x+2,2)
      both(s=>line(cx+15*s,2,cx+15*s,base))
      for(let j=-1;j<=1;j++){
        const x=cx+9*j,y=6-round(3*max(0,sin(2*t+j*2)))
        stamp(x-3,y,'#..###/#####.#/#..###')
      }
      box(5,base-1,w-6,base)
    })
    port('segel','Kreuz gegen den Wind',(_,t)=>{
      const x=cx+round(8*sin(t)),u=round(2*cos(t))
      line(x,8,x+u,0)
      both(s=>{
        line(x+u,0,x+8*s,7)
        line(x+s,7,x+8*s,7)
        for(let j=1;j<6;j++)if(s*cos(t)>0)line(x+u,j,x+j*s,j)
      })
      stamp(x-10,8,'#####################/..#################')
      ripples(t)
    })
    port('poller','Festmachen',(_,t)=>{
      stamp(5,2,'#############/.###########/...#######/...#######/...#######/...#######/.###########/#############')
      for(let k=0;k<2;k++){
        line(6,5+k,15,7-k)
        for(let x=16;x<w;x++){
          const a=(x-16)/(w-16)
          dot(x,7-k-4*a+sin(PI*a)*3*sin(t))
        }
      }
      line(0,base,cx,base)
    })
    port('schleuse','Schleusenkammer',(_,t)=>{
      const y=6+round(2*cos(t))
      both(s=>{
        line(cx+13*s,1,cx+13*s,base)
        for(let j=0;j<=7;j++)line(cx+14*s,base-j,cx+s*(16+j),base-j)
      })
      line(cx-12,y,cx+12,y)
      stamp(cx-7,y-4,'...##/..####/###############/..###########')
      ripples(t)
    })
    port('moewe','Möwe am Kai',(_,t)=>{
      stamp(1,7,'#.##.#.##.#.##/##############/#...........##/#...........##')
      const x=cx+3+round(9*sin(t)),y=4+2*cos(t)
      stamp(x-4,y-1,'......###/#....#####/.#######/..####')
      both(s=>path(x,y,x+4*s,y-3*sin(3*t),x+9*s,y-2*sin(3*t)))
      ripples(t)
    })
    port('beiboot','Beiboot am Davit',(_,t)=>{
      const y=5-round(2*cos(t))
      path(3,base,3,0,cx+12,0,cx+12,2)
      line(3,6,10,0)
      both(s=>line(cx+9*s,0,cx+9*s+sin(t),y))
      stamp(cx-12+sin(t),y,'########################/.##..##....##....##..##/...##################')
      ripples(t)
    })
    port('boje','Leuchttonne',(i,t)=>{
      const x=cx+round(2*sin(t))
      path(cx-4,8,x,3,cx+4,8)
      line(x-2,6,x+2,6)
      stamp(cx-6,8,'#############/.###########')
      spark(x,2,i%8<4?3:1)
      for(let u=0;u<w;u++)if(abs(u-cx)>6)dot(u,8+sin(.4*u+2*t))
      ripples(t)
    })
    port('windpark','Windpark auf See',(_,t)=>{
      for(let j=-1;j<=1;j++){
        const x=cx+j*14
        line(x,4,x,9)
        for(let k=0;k<3;k++)along(x,4,4,t+j+tau*k/3)
      }
      ripples(t)
    },6)
    port('anker','Anker lichten',(i,t)=>{
      const y=round(2+2*cos(t)),x=cx+round(2*sin(t))
      for(let j=0;j<y;j++)dot(x+j%2,j)
      stamp(x-6,y,'.....###/.....#.#/...#######/......#/......#/##....#....##/###...#...###/.##...#...##/..####.####/.....###')
      ripples(t)
      both(s=>dot(cx+s*10,8+sin(2*t+s)))
    })
    port('nebel','Nebelglocke',(i,t)=>{
      const x=cx+round(3*sin(2*t))
      line(cx,0,x,3)
      stamp(x-6,2,'....#####/...#######/..###...###/..##.....##/.###.....###/#############')
      line(x,7,x+3*cos(t*2),9)
      both(s=>{
        const r=x+s*(9+i%6)
        path(r,2,r+2*s,5,r,8)
      })
    })
    port('rudern','Im Achter',(_,t)=>{
      const x=cx-17+round(2*sin(t))
      for(let j=0;j<8;j++){
        const a=x+4*j,y=4+sin(t)
        stamp(a,y,'##/##/.#')
        line(a+1,y+2,a+4*cos(t),7+2*sin(t))
      }
      line(x-3,8,x+34,8);line(x-1,9,x+32,9)
      ripples(t)
    })
    port('werft','Im Trockendock',(i,t)=>{
      const lift=round(1-cos(t))
      stamp(cx-14,lift,'.............#####/............#######/.......##...#.#.#.#/#############################/.###########################/...#######################')
      both(s=>{
        line(cx+12*s,base,cx+6*s,5+lift)
        line(cx+13*s,base,cx+7*s,5+lift)
        for(let j=0;j<3;j++)dot(cx+s*(3+j*3),4+lift,0)
      })
      const x=cx+round(12*sin(t))
      spark(x,6+lift,1+i%3)
      for(let j=0;j<4;j++)dot(x+sin(i+j)*j,6+j+lift)
    })
    port('stapel','Stapellauf',(i,t)=>{
      const d=min(1,i*i/320)
      line(0,4,cx,base);line(0,5,cx-3,base)
      const x=round(3+w*d),y=round(3+min(5,10*d))
      stamp(x-7,y-3,'....##/..#####/################/.##############')
      if(d>.32)for(let k=0;k<12;k++)dot(17+k,base-1-5*sin(PI*d)*abs(cos(k)))
      ripples(t)
    })
    port('tau','Im Schlepptau',(_,t)=>{
      const x=round(2*sin(t))
      stamp(1+x,3,'...##/..#####/..#.#.#/..#####/############/.##########')
      stamp(cx+4+x,2,'....##/...####/..######/##################/.################/..##############')
      for(let k=0;k<16;k++)dot(11+x+k,6+sin(k*PI/16)*(1+cos(t)))
      ripples(t)
    })
    port('sturm','Sturmflut',(i,t)=>{
      for(let u=0;u<w;u++){
        const y=6+2*sin(2*t+.45*u)+sin(t+.7*u)
        dot(u,y);if((u+i)%3)dot(u,y+2)
      }
      stamp(3,0,'.###/.#.#/.###/.#/.###/.#/.###/.#/.###/.#/.###')
      for(let j=0;j<9;j++)line((j*7-i+w)%w,0,(j*7-i+w)%w-2,3)
    })
    port('flaggen','Signalflaggen',(_,t)=>{
      for(let j=-1;j<=1;j++){
        const x=cx+14*j-5
        line(x,0,x,base)
        for(let u=1;u<=9;u++){
          const y=2+sin(t*2-u*.6+j)
          dot(x+u,y);dot(x+u,y+5)
          for(let k=1;k<5;k++)if((j===0?k:u+j*k)%4<2)dot(x+u,y+k)
        }
      }
    })
    port('buddel','Buddelschiff',(i,t)=>{
      stamp(cx-15,0,'...##################/..#..................#/.#....................#/.#.....................#########/#.............................#/#.............................#/#.............................#/.#.....................#########/.#....................#/..#..................#/...##################')
      stamp(cx-11,2+round(.6*sin(t)),'......#/.....##.#/....###.##/...####.###/#############/.###########')
      spark(cx+15,2,1+i%3)
    })
    port('rad','Schaufelraddampfer',(i,t)=>{
      stamp(cx-16,0,'.....##..##/.....##..##/...#########################/...#.#.#.#.#.#.#.#.#.#.#.#.#/..###########################/###############################/.#############################/..##########################')
      box(cx-5,2,cx+5,9,0)
      wheels(cx,6,t,4)
      for(let j=0;j<6;j++)along(cx,6,4,t+j*PI/3)
      ripples(t)
    })

    // Berge · the summit on foot, then ski country
    const peak=pack('Berge','berg')
    function ridge(x,y,r){
      path(x-r,base,x,y,x+r,base)
      path(x-r*.35,y+.35*(base-y),x-1,y+2,x+1,y+4,x+r*.4,y+.4*(base-y))
    }
    function pine(x,y){
      stamp(x-3,y-6,'...#/..###/...#/..###/.#####/#######/...#')
    }
    function snow(i){
      for(let j=0;j<15;j++)dot((j*11+floor(i/3))%w,(j*7+i)%12)
    }
    peak('rucksack','Rucksack packen',(i,t)=>{
      const y=round(4*(1-cos(t))/2)
      stamp(cx-4,y,'#########/#.#.#.#.#/#########')
      stamp(cx-10,3,'..#################/..#...............#/#####...####....#####/#.#################.#/#.#.#...........#.#.#/#.#.#...........#.#.#/#####...........#####/..#################')
      both(s=>{
        const x=cx+s*(16+3*cos(t))
        line(x,2,x-s*2,base)
        line(x-2,2,x+2,2)
      })
    })
    peak('wegweiser','Weg zur Alm',(i,t)=>{
      line(cx,0,cx,base)
      const x=round(2*sin(t))
      stamp(cx-6+x,1,'##############/################/##############')
      stamp(cx-10-x,5,'..##############/################/..##############')
      for(let j=0;j<4;j++)dot(cx-3+j*3+x,2,0)
      for(let j=0;j<3;j++)dot(cx-5+j*3-x,6,0)
      pine(4,base);pine(w-5,base)
      gull(6+i/2,1,t*3)
      line(cx-4,base,cx+4,base)
    })
    peak('grat','Gratwanderung',(i,t)=>{
      const slope=u=>base-4*abs(sin(u*PI/w))
      for(let u=0;u<w;u++)dot(u,slope(u))
      const x=round(i*w/24),y=slope(x)-6
      walk(x,y,t*4);box(x-3,y+1,x-1,y+3)
      line(x+1,y+3,x+4+sin(t*4),y+6)
      ridge(w-7,1,7)
    })
    peak('gipfel','Gipfelkreuz',(i,t)=>{
      path(0,base,9,7,13,9,cx,6,cx+9,base,w-5,7,w-1,9)
      box(cx-1,0,cx,6);box(cx-4,1,cx+3,2)
      for(let k=1;k<=8;k++){
        const y=1+sin(k*.6-t*2)
        dot(cx+3+k,y);dot(cx+3+k,y+1);dot(cx+3+k,y+2)
      }
      twinkle(i,5,2,12,4,w-5,4)
    },6)
    peak('gondel','Alpengondel',(i,t)=>{
      const x=cx-6+round(4*sin(t)),y=round(1-.8*sin(t))
      line(0,3,w-1,0)
      stamp(x,y,'.....####/......##/..##########/.############/##...##....##/##...##....##/#############/.###########')
      for(let j=0;j<3;j++)pine((w*2+j*16-i*2)%w,base+3)
    })
    peak('abfahrt','Abfahrt im Pulverschnee',(i,t)=>{
      const x=cx+round(7*sin(t)),y=round(1+cos(t*2))
      stamp(x-3,y,'..####/.###..#/..####/..###/.###/#####/....##/....#')
      line(x,y+3,x-7,y+6);line(x-1,y+4,x-9,y+7)
      line(x-6,y+8,x+6,y+8);line(x+6,y+8,x+8,y+6)
      for(let j=0;j<6;j++)dot(x-7-j,base-(i+j)%4)
      pine((47-2*i)%w,base)
    })
    peak('slalom','Torlauf',(i,t)=>{
      const x=cx+round(11*sin(t)),a=round(3*cos(t))
      stamp(x+a-1,1,'###/###/.#/###')
      both(s=>{
        line(x+a+s,4,x+5*s,5)
        line(x+a,4,x+s*2,8)
        line(x+s*2-2,9,x+s*2+2,9)
        const y=(i+(s>0?6:0))%12
        stamp(cx+15*s-1,y,'####/####/#/#/#/#')
      })
    })
    peak('kakao','Kakao auf der Hütte',(i,t)=>{
      stamp(cx-10,4,'###############/###############/##...........######/##...........##...#/##...........######/.#############/..###########')
      for(let j=-1;j<=1;j++)smoke(i+4*j,cx-3+j*4,4)
      both(s=>stamp(cx+s*16-1,6,'###/#.#/###'))
    },6)
    peak('alphorn','Alphornruf',(i,t)=>{
      stamp(5,0,'..###/.####/..##/..##/####/###/.##/.##/#..#/#..#/#..#')
      path(8,3,cx+8,8,cx+13,5)
      path(8,3,cx+9,10,cx+17,7,cx+13,5)
      for(let j=0;j<2;j++){
        const x=cx+12+(i+8*j)%16
        path(x,4,x+2,2,x+1,0)
      }
    })
    peak('glocke','Kuhglocke',(_,t)=>{
      const x=cx+round(4*sin(t))
      path(cx-12,0,x,3,cx+12,0)
      stamp(x-7,2,'....#######/...#########/...##....##/..##......##/.##........##/###############/###############')
      stamp(x+2*cos(t)-1,9,'###/.#')
      both(s=>path(x+10*s,4,x+s*(11+2*abs(sin(t))),6,x+10*s,8))
    })
    peak('edelweiss','Edelweiß',(i,t)=>{
      const x=cx+round(2*sin(t))
      line(cx,base,x,4)
      for(let j=0;j<8;j++){
        const a=tau*j/8
        along(x+2*cos(a),4+2*sin(a),j%2?3:2,a)
      }
      both(s=>{
        line(cx,base,cx+6*s,7)
        line(cx,base-1,cx+6*s,7)
        spark(cx+s*13,4,1+round(1+cos(2*t+s)))
      })
    })
    peak('kristall','Kristallhöhle',(i,t)=>{
      for(let j=-2;j<=2;j++){
        const x=cx+7*j,y=abs(j)*2+round((1+sin(t+j))*1.6)
        path(x-3,base,x-3,y+3,x,y,x+3,y+3,x+3,base,x-3,base)
        line(x,y,x,base)
        const r=(i+j+24)%12
        if(r>y+3)line(x-2,r,x-1,r-1)
        if(y>2&&sin(t+j)<-.45)spark(x,y-2,2)
      }
    })
    peak('wand','An der Steilwand',(_,t)=>{
      path(cx-2,0,cx+5,4,cx+6,7,cx+9,base,w-1,base)
      const x=cx-4,y=4+2*sin(t)
      line(x,0,x,y+1)
      stamp(x-2,y-2,'##/##/.#/.#/.#')
      both(s=>{
        line(x-1,y,x+3,y-1+2*s*cos(2*t))
        line(x-1,y+2,x+5,y+3+s*sin(2*t))
      })
      ridge(6,4,7)
    })
    peak('wasserfall','Gletscherwasser',(i,t)=>{
      both(s=>path(cx+5*s,1,cx+11*s,1,cx+13*s,4,cx+18*s,5,cx+20*s,base))
      for(let j=-5;j<=5;j++){
        const y=(i+j*j)%8
        line(cx+j,y,cx+j*1.25,y+3)
        dot(cx+j*2,8+sin(t*3+j))
      }
      ripples(t)
    })
    peak('sessel','Sessellift',(i,t)=>{
      line(0,0,w-1,0)
      for(let j=0;j<2;j++){
        const x=((i+12*j)%24)*2-3
        line(x,0,x,6);line(x-4,6,x+4,6)
        both(s=>{
          stamp(x+s*2-1,2,'##/##/##/##')
          line(x+s*2,6,x+s*3+sin(t*2),9)
          line(x+s*3-2,base,x+s*3+2,base)
        })
      }
    })
    peak('lawine','Schneelawine',(i,t)=>{
      ridge(10,0,15);pine(w-5,base)
      for(let j=0;j<9;j++){
        const d=(i+j)%24
        oval(12+d,1+min(9,d*.46)+sin(j),1+floor(d/10))
      }
    })
    peak('bike','Downhill-Bike',(i,t)=>{
      const x=cx+3*sin(t),y=8-round(2*abs(sin(t)))
      both(s=>wheels(x+s*6,y,2*t,2))
      path(x-6,y,x-2,y-3,x+1,y,x+4,y-4,x+6,y,x-6,y)
      stamp(x-2,y-6,'..###/..###/.##/##')
      line(x,y-4,x+4,y-4)
      for(let j=0;j<w;j++)dot(j,base+1+cos(t*2+j*.4))
    })
    peak('zelt','Biwak',(i,t)=>{
      stamp(cx-12,3,'.......############/......##############/.....##.#############/....##...#############/...##.....#############/..##.......#############/.##.........#############/##########################')
      twinkle(i,5,3,cx-4,1,w-6,1,cx+12,3)
      for(let j=0;j<4;j++)line(3+j,base,4+j,8+sin(t*3+j)*2)
    })
    peak('steg','Hängebrücke',(i,t)=>{
      const sag=u=>base-4+3*sin(PI*u/w)
      for(let u=0;u<w;u++){
        const y=sag(u)
        dot(u,y);dot(u,y-3)
        if(u%5===0)line(u,y-3,u,y)
      }
      const x=round(w*i/24)
      walk(x,sag(x)-6,t*4)
      both(s=>line(cx+s*18,1,cx+s*18,base))
    })
    peak('spalte','Gletscherspalte',(i,t)=>{
      path(0,1,14,1,cx,5,cx-4,7,cx,base)
      path(w-1,1,cx+7,1,cx+4,4,cx+7,6,cx+3,base)
      for(let j=0;j<4;j++){
        const x=cx+2+2*sin(j+t)
        dot(x,(i+j*3)%12)
      }
      twinkle(i,9,4,w-8,6,4,8)
    })
    peak('haken','Karabiner',(i,t)=>{
      stamp(cx-10,0,'....##############/..##################/.###..............###/###................##/##.................##/##.................##/##.................##/###...............###/.###.............###/..######.....######/....####.....####')
      line(cx-3,10,cx+4,8+2*cos(t))
      for(let j=0;j<3;j++)oval(1+j*4,4+sin(t+j),3,1)
      spark(cx+16,4,1+round(1+cos(t*2)))
    })
    peak('horn','Matterhorn',(i,t)=>{
      path(0,base,10,8,cx-2,1,cx+3,0,cx+5,5,cx+8,8,w-1,base)
      path(cx+2,1,cx,3,cx+1,6,cx-2,9)
      path(cx-7,4,cx-4,4,cx-2,6,cx-1,3)
      // A low cloud passes behind the summit, one column at a time.
      for(let j=-4;j<=4;j++){
        const x=(round(w*i/24)+j+w)%w
        if(x<cx-6||x>cx+5){
          dot(x,3)
          if(abs(j)<3)dot(x,2)
        }
      }
      twinkle(i,4,5,w-7,4)
    },6)
    peak('schnee','Schneeschuhe',(i,t)=>{
      for(let j=0;j<6;j++){
        const x=(j*8-i*2+48)%48,y=j%2?3:8
        oval(x,y,5,2)
        for(let u=-2;u<=2;u+=2)line(x+u,y-1,x+u,y+1)
      }
    })
    peak('adler','Über den Gipfeln',(_,t)=>{
      ridge(5,5,7);ridge(cx,6,9);ridge(w-8,4,8)
      const x=cx+round(10*sin(t)),y=2+cos(t)
      stamp(x-3,y,'.....##/#######/..###')
      both(s=>{
        line(x,y,x+4*s,y-1)
        line(x+s*4,y-1,x+s*8,y+sin(t*2)*2)
      })
    })
    peak('hutte','Eingeschneit',(i,t)=>{
      stamp(cx-8,1,'.....##...###/....####..###/...######.###/..###########/.#############/##############/.##..##...###/.######...###/.##..##...###/.######...###')
      pine(5,base);pine(w-5,base)
      snow(i)
    })

    // Wilder Westen · an outlaw on the run and a prospector's lucky day
    const west=pack('Wilder Westen','west')
    function cactus(x,y){
      stamp(x-3,y-8,'...#/#..#/#..#..#/#..#..#/####..#/...####/...#/...#/...#')
    }
    function gallop(x,y,t){
      stamp(x,y,'..............#..#/.............######/............###.####/..#############..##/..############/..###########')
      for(let j=0;j<4;j++){
        const a=t+PI*(j%2)+j*.6,u=x+3+floor(j/2)*8
        line(u,y+5,u+3*cos(a),y+7+sin(a))
      }
      for(let k=0;k<6;k++)dot(x+1-k,y+3+sin(t+k*.8))
    }
    west('gesucht','Steckbrief',(i,t)=>{
      const x=cx+round(2*sin(t))
      frame(x-10,0,x+10,base)
      stamp(x-7,1,'.....#####/....#######/..###########/....##.#.##/....#######/.....#...#/.....#####/...#########/.#############')
      both(s=>{
        stamp(cx+s*16-2,2,'..#/.####/#.#/.###/..#.#/####/..#')
        if(i%8<3)dot(x+s*2,4)
        spark(cx+s*16,9,1+round(.6+.6*sin(2*t+s)))
      })
    })
    west('ritt','Galopp durch die Prärie',(i,t)=>{
      const x=cx-9+round(2*sin(t))
      gallop(x,3,3*t)
      stamp(x+5,0,'..###/#######/..##/..###/..#..##/..#')
      for(let j=0;j<w;j++)if((j+i*2)%12<3)dot(j,base)
      for(let j=0;j<4;j++)dot(x-4-j,base-(i+j)%3)
    },8)
    west('lasso','Lasso schwingen',(_,t)=>{
      stamp(8,1,'..####/########/..###/..##/...#/..##/.###/.#..#/#....#/#....#')
      const x=cx+7+5*cos(t),y=4+2*sin(t)
      line(11,5,x-8,y);oval(x,y,8,2+abs(sin(t)))
      line(11,6,6,9)
    })
    west('gitter','Hinter Gittern',(i,t)=>{
      const x=cx+round(4*sin(t))
      stamp(x-6,1,'...#######/..#########/..##.###.##/..#########/...##...##/....#####/..#########/#############/#############')
      for(let x=3;x<w;x+=6){
        line(x,0,x,base);line(x+1,0,x+1,base)
      }
      line(0,0,w-1,0);line(0,base,w-1,base)
      both(s=>stamp(cx+s*9-1,6,'####/#..#/####'))
    },6)
    west('pickel','Spitzhacke',(i,t)=>{
      const a=.1-1.6*max(0,sin(t)),x=10+15*cos(a),y=9+9*sin(a)
      line(7,base,x,y);line(8,base,x+1,y)
      line(x-4*sin(a),y+4*cos(a),x+4*sin(a),y-4*cos(a))
      stamp(cx+2,6,'....#####/..#########/.############/##############/###############')
      if(y>6)for(let k=0;k<6;k++)dot(x+2*k,5-(i+k)%5)
    })
    west('waschen','Goldwaschpfanne',(i,t)=>{
      const x=cx+round(4*sin(t*2)),y=5+sin(t)
      oval(x,y,12,3)
      path(x-12,y,x-9,y+4,x+9,y+4,x+12,y)
      for(let j=-2;j<=2;j++)dot(x+j*3+sin(t*2),y+sin(t+j))
      spark(x+3,y,1+round(1+cos(2*t)))
      ripples(t)
    })
    west('gold','Goldnugget',(i,t)=>{
      stamp(cx-9,1,'.......########/....####....####/..###...#########/.##..############/###################/##################/.################/..##############/....##########')
      for(let j=0;j<4;j++)dot(cx-8+(i+j)%18,4+j,0)
      both(s=>spark(cx+s*15,cy+2*s,1+round(1+sin(2*t+s))))
    })
    west('tresor','Banksafe',(i,t)=>{
      frame(cx-11,0,cx+11,base)
      stamp(cx-8,2,'.....#######/....#########/..#####.#######/.#######.#######/#################')
      const x=cx+round(9*cos(t))
      box(cx-10,1,x,base-1,0)
      frame(cx-10,1,x,base-1)
      if(x>cx+1)wheels(cx-4,5,3*t)
      else spark(cx+5,4,2+i%2)
    })
    west('busch','Steppenläufer im Wind',(i,t)=>{
      cactus(4,base);cactus(w-6,base)
      const x=i*w/24,y=6-2*abs(sin(3*t))
      for(let j=0;j<8;j++){
        const a=j*PI/4+2*t
        along(x,y,4,a)
        line(x+3*cos(a),y+3*sin(a),x+3*cos(a+.8),y+3*sin(a+.8))
      }
      ripples(t)
    })
    west('geier','Kreisende Geier',(_,t)=>{
      stamp(1,3,'..######/..######/.########/.########/##########/###########/############/##############')
      for(let j=0;j<3;j++){
        const a=t+j*tau/3,x=cx+5+11*cos(a),y=5+3*sin(a)
        gull(x,y,3*t+j);dot(x+1,y)
      }
    })
    west('wagen','Planwagen',(i,t)=>{
      const x=cx-11+round(4*sin(t))
      stamp(x,0,'...##############/..##..###..###..##/.##..###..###..#..#/###..###..###..#..#/###..###..###..#..#/###################/.#################')
      wheels(x+4,8,2*t,2);wheels(x+15,8,2*t,2)
      line(x+17,6,x+25,6)
      for(let j=0;j<w;j++)if((j+i)%7<3)dot(j,base)
    })
    west('herde','Bisonherde',(i,t)=>{
      for(let j=0;j<3;j++){
        const x=(i*2+j*16)%48-3,y=1+(j%2)*2
        stamp(x,y,'......###..#.#/....##########/..##########.#/#.############/.#########.###')
        for(let k=0;k<4;k++){
          const u=x+3+6*floor(k/2)
          line(u,y+4,u+2*sin(3*t+j+k*PI),y+6)
        }
      }
    })
    west('rodeo','Rodeo',(i,t)=>{
      const x=cx-9+round(3*sin(t)),y=4+round(cos(2*t))
      stamp(x,y,'.............#....#/..##########.#####/.##############.###/.###########...####')
      for(let s of [-1,1]){
        const u=x+6+4*s
        line(u,y+3,u+4*s,y+4+2*s*sin(2*t))
      }
      stamp(x+3+sin(2*t),y-4,'..###/#######/..##/..###/..#')
      line(x+5,y-1,x+1,y-4)
    })
    west('hut','Cowboyhut',(_,t)=>{
      const x=cx+round(5*sin(t)),y=round(1+cos(t*2))
      stamp(x-13,y,'........###....###/.......############/......##############/......##############/#....###..........###....#/.##..################..##/..######################/....##################')
      line(cx-8,base,cx+8,base)
    })
    west('abend','Sonnenuntergang im Tal',(i,t)=>{
      cactus(5,base)
      stamp(w-14,4,'......####/.....######/.....######/....########/...##########/.############/##############')
      const y=round(8-4*cos(t))
      for(let k=-5;k<=5;k++){
        const z=round(Math.sqrt(25-k*k))
        for(let u=y-z;u<=min(base-1,y+z);u++)if(u<6||u%2)dot(cx+k,u)
      }
      line(0,base,w-1,base)
    },6)
    west('saloon','Schwingtüren',(i,t)=>{
      both(s=>{
        const x=cx+s*12,u=x-s*(3+8*abs(cos(t)))
        box(x-1,0,x+1,base)
        path(x,4,u,1,u,9,x,7)
        for(let j=0;j<3;j++)line(x,4+j,u,3+j*2)
      })
      if(abs(cos(t))<.75)stamp(cx-4,2,'..####/#########/..##.#/..####/...##/.######')
    })
    west('windrad','Windpumpe',(_,t)=>{
      const x=cx-5
      for(let j=0;j<8;j++){
        const a=t/4+j*PI/4
        along(x,4,4,a);along(x,4,4,a+.26)
      }
      path(x-4,base,x,4,x+4,base)
      line(x+3,4,x+9,4)
      stamp(x+8,2,'..##/####/####/..##')
      // The hub drives a reciprocating pump rod.
      const rod=x+round(1.5*cos(t)),top=5+round(sin(t))
      line(x,4,rod,top);line(rod,top,rod,base-1)
      cactus(w-6,base)
    })
    west('stern','Sheriffstern',(i,t)=>{
      for(let j=0;j<6;j++){
        const a=j*PI/3+t/3
        path(cx+4*cos(a-.52),5+2*sin(a-.52),cx+9*cos(a),5+5*sin(a),cx+4*cos(a+.52),5+2*sin(a+.52))
        spark(cx+9*cos(a),5+5*sin(a),1+Number(floor(i/4)===j))
      }
      oval(cx,5,3,2)
      both(s=>line(cx+12*s,5,cx+(16+3*sin(t))*s,5))
    })
    west('rauch','Rauchzeichen',(i,t)=>{
      stamp(3,8,'############/.##########/############')
      for(let k=0;k<5;k++)line(6+k,8,6+k,6+sin(t*3+k))
      for(let j=0;j<3;j++){
        const a=(i+j*8)%24
        oval(9+1.15*a,6-4*sin(a*.09),1+floor(a/6),1)
      }
    })
    west('schlucht','Canyonritt',(i,t)=>{
      both(s=>{
        const x=cx+s*14
        for(let j=0;j<9;j++)line(x+s*floor(j/2),j+3,x+s*10,j+3)
      })
      line(0,5,w-1,5)
      const x=round(w*i/24)
      stamp(x-4,0,'....#..##/....#.###/.#######/##....#')
      dot(x-3+i%2,4);dot(x+2-i%2,4)
      ripples(t)
    })
    west('eisen','Hufeisenwurf',(i,t)=>{
      const x=6+round(30*i/24),y=6-3*sin(PI*i/24)
      for(let j=-8;j<=8;j++){
        const a=j*.3+2*t
        line(x+3*cos(a),y+3*sin(a),x+4*cos(a),y+4*sin(a))
      }
      line(w-6,6,w-6,base)
      line(w-13,base,w-1,base)
      if(i>21)spark(w-6,5,2)
    })
    west('oel','Ölpumpe',(_,t)=>{
      const y=round(3*sin(t))
      path(cx-6,base,cx,4,cx+6,base)
      line(cx-11,4-y,cx+11,4+y)
      line(cx-11,3-y,cx+11,3+y)
      stamp(cx+9,3+y,'####/.###/..##')
      line(cx+12,5+y,cx+12,base)
      wheels(cx-14,8,t,2)
      line(cx-11,4-y,cx-14+2*cos(t),8-2*sin(t))
    })
    west('ranch','Ranch am Morgen',(i,t)=>{
      stamp(cx-9,0,'.......#####/.....#########/..###############/###################/.#...#########...#/.#.#.#.......#.#.#/.#...#.#####.#...#/.#####.#...#.#####/.#...#.#...#.#...#/.#...#.#...#.#...#/.#####.#...#.#####')
      both(s=>{
        line(cx+10*s,7,cx+20*s,7)
        for(let j=0;j<3;j++)line(cx+(11+j*4)*s,6,cx+(11+j*4)*s,base)
      })
      smoke(i,cx+7,3)
      gull(6,3,t*2)
    })
    west('lore','Grubenlore',(i,t)=>{
      const x=cx-9+round(4*sin(t))
      stamp(x,2,'....###...####/..##############/##################/.##............##/..##..........##/...############/....##......##')
      posts(i,base-1)
      for(let j=0;j<4;j++){
        const u=(12*j-2*i+48)%48
        line(u,0,u+2,2);line(u,0,u-1,1)
      }
      spark(x+8,2,1+i%3)
    })
    west('stiefel','Stiefel mit Sporen',(i,t)=>{
      const y=round(2-2*cos(t))
      stamp(cx-6,y,'##########/.########/.########/.########/.##########/.##############/#################/####...#########')
      wheels(cx-9,y+5,t,2)
      line(cx-11,base,cx+14,base)
      if(y>2)both(s=>line(cx+14*s,9,cx+17*s,7))
    })
  }
})()
