// The science collections use a common set of tiny plotting tools.
// Positions, including the endpoints of lines, are in physical LEDs.
(() => {
  const {abs,sin,cos,min,max,round,floor,PI,hypot}=Math
  const tau=2*PI, sides=[-1,1]
  function tools(kit){
    const {w,h,cx,cy,line,dot,sprite,spark,loop}=kit
    const base=h-1
    const stamp=(x,y,pattern)=>sprite(x,y,pattern.split('/'))
    function path(...points){
      for(let j=2;j<points.length;j+=2)line(points[j-2],points[j-1],points[j],points[j+1])
    }
    function oval(x,y,rx,ry=rx){
      const steps=Math.ceil(tau*max(rx,ry)*1.25)
      for(let k=0;k<steps;k++)dot(x+rx*cos(k*tau/steps),y+ry*sin(k*tau/steps))
    }
    function bar(x,y,width,height){
      for(let j=0;j<height;j++)line(x,y+j,x+width-1,y+j)
    }
    function sky(i){
      for(const [x,y,a] of [[3,2,0],[10,5,8],[6,9,4],[w-5,7,6],[w-10,1,1],[w-2,3,7]])
        spark(x,y,[0,1,1,1,2,2,1,1,1,1,0,0][(i+a)%12])
    }
    const pack=(group,prefix)=>(id,name,draw,speed=7)=>loop(prefix+'-'+id,name,speed,24,draw,group)
    return {...kit,base,stamp,path,oval,bar,sky,pack}
  }

  function space({w,h,cx:c,cy:b,base,line,dot,spark,stamp,bar,sky,path,oval,pack}){
    const scene=pack('Weltraum','kosmos')
    // Airmail for Mars. The same six-wheel chassis is lowered and drives off.
    function rocks(i){
      for(let j=0;j<6;j++){
        const x=(j*8+48-2*i)%48
        line(x,base,x+3,base)
        if(j%3===0)dot(x+2,base-1)
      }
    }
    function rover(x,y){
      stamp(x,y,'..#########./.###########/..#...#...#/.###.###.###/..#...#...#')
    }
    scene('schirm','Marsfallschirm',(i,t)=>{
      const x=c+round(5*sin(t)),y=round(1-cos(t))
      stamp(x-9,y,'.....#########.../..####...#...####/.##.#....#....#.##/###################')
      for(const d of sides)line(x+8*d,y+3,x+2*d,y+7)
      stamp(x-4,y+6,'...###/.#######/..#####')
      for(let j=0;j<9;j++)if(abs(j*5-x)>10)line(j*5,(j*7+24-i)%12,j*5,(j*7+24-i)%12+1)
    })
    scene('kran','Landung am Seil',i=>{
      const y=min(base-5,1+floor(i/3)),dy=max(0,4-i,i-15)
      rocks(0);rover(c-6,y)
      stamp(c-9,-dy,'.####..#####..####/###################/###.............###')
      for(const d of sides){
        if(i<=15)line(c+4*d,1-dy,c+4*d,y+1)
        line(c+8*d,2-dy,c+10*d,5+i%3-dy)
        line(c+9*d,3-dy,c+12*d,4+i%2-dy)
        if(i>10)spark(c+d*(7+i%9),base-1-i%3,1+i%2)
      }
    },6)
    scene('rover','Fahrt durchs Kraterfeld',(i,t)=>{
      const x=c-7+round(4*sin(t)),y=base-5-round(abs(sin(3*t)))
      rocks(i);rover(x,y)
      line(x+8,y,x+8,y-3);stamp(x+6,y-4,'######/##..##/######')
      line(x+12,y+1,x+15,y+3);dot(x+16,y+2)
      for(let j=0;j<3;j++)dot(x-2-j*2,y+4-(j+i)%3)
      stamp(3,0,'.###/#...#/.###')
    })
    scene('probe','Gesteinsprobe',(i,t)=>{
      const d=round(2-2*cos(t))
      rover(4,base-4);path(12,base-4,17,1,c+6,1,c+6,2+d)
      stamp(c+4,d+1,'#####/.###/..#')
      for(let j=0;j<3;j++)dot(c+6+(j+i)%2,4+j+d)
      path(c-3,base,c+2,base-3,c+9,base-3,c+14,base,w-1,base)
      if(d>=2)for(const s of sides)spark(c+6+s*(3+i%5),base-4-i%3,1+i%2)
    })
    // A listening station decodes a visitor's message.
    scene('schuessel','Radioteleskop',(i,t)=>{
      const a=.75+.27*sin(t)
      for(let j=-6;j<=6;j++){
        const r=j*j/10
        dot(14+j*cos(a)+r*sin(a),7+j*sin(a)-r*cos(a))
      }
      path(10,base,14,7,18,base,9,base)
      line(14,7,14+6*sin(a),7-6*cos(a))
      for(let j=0;j<3;j++){
        const x=w-3-(i+j*8)%24
        path(x,1,x+2,3,x+2,5,x,7)
      }
    })
    scene('botschaft','Kontakt aus dem All',i=>{
      line(0,0,w-1,0);line(0,base,w-1,base)
      const code='101101011100101100001001000111101011010010011010'
      for(let x=0;x<w;x++){
        const y=code[(x+i*2)%48]==='1'?3:7
        dot(x,y)
        if(code[(x+i*2+47)%48]!==code[(x+i*2)%48])line(x,3,x,7)
      }
    })
    scene('strahl','Traktorstrahl',(i,t)=>{
      sky(i)
      stamp(c-8,0,'......#####/....#########/..##..##.##..##/#################')
      const d=round(2+2*cos(t))
      for(const s of sides){
        line(c+3*s,4,c+(5+d)*s,base);dot(c+(7+d)*s,base)
        dot(c+2*s,4+i%6)
      }
      stamp(c-2,4+d,'.###/#####/#...#')
    })
    scene('gruss','Gruß vom Mars',(i,t)=>{
      const y=round(.5+.5*sin(t*2))
      stamp(c-10,y,'..#.....#/...#...#/..#######/.#########/###.###.###/###.###.###/.#########/...#...#/..##...##')
      const x=c+6+round(2*cos(t*3))
      line(c,6+y,x,5);stamp(x-2,1,'#.#.#/#.#.#/#####/.###')
      spark(5,5,1+i%3);spark(w-6,7,1+floor(i/4)%3)
    })
    scene('station','Orbitallabor',(i,t)=>{
      sky(i)
      const y=b+round(2*sin(t))
      line(c-14,y,c+14,y);stamp(c-5,y-2,'....###/.#########/##..##..###/.#########/....###')
      for(const d of sides)for(const a of [9,13]){
        const r=round(1.7+1.6*cos(t))
        bar(c+a*d-1,y-r,3,r*2+1);dot(c+a*d,y,0)
      }
    })
    scene('dock','Andockmanöver',(i,t)=>{
      sky(i);stamp(w-15,0,'....####/....####/....####/..########/###########/#..##....##/###########/..########/....####/....####/....####')
      const x=w-29-round(8-8*cos(t))
      stamp(x,2,'..####/.######/##...######/##...#########/##...######/.######/..####')
      if(i<10)line(x-2-i%4,5,x-1,5)
    })
    scene('segel','Sonnensegel',(_,t)=>{
      const x=c+4*cos(t),r=3+6*abs(cos(t))
      path(x-r,5,x,0,x+r,5,x,10,x-r,5,x+r,5);line(x,0,x,10)
      for(let j=0;j<8;j++){
        const a=t+j*PI/4
        line(5+3*cos(a),5+3*sin(a),5+5*cos(a),5+5*sin(a))
      }
      oval(5,5,2);line(x+r,5,x+r+5,5);bar(x+r+4,4,3,3)
    })
    scene('eclipse','Totale Sonnenfinsternis',(i,t)=>{
      const offset=round(6+6*cos(t))
      for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)
        if(hypot(x,y)<=4.4&&hypot(x-offset,y)>3.6)dot(c+x,b+y)
      for(let j=0;j<12;j++){
        const a=j*PI/6+t
        line(c+5.4*cos(a),b+5*sin(a),c+(j%2?7:10)*cos(a),b+6*sin(a))
      }
      if(!offset)spark(c-4,b-2,3)
    },6)
    scene('pulsar','Doppelstrahl eines Pulsars',(i,t)=>{
      sky(i);oval(c,b,2);dot(c,b)
      for(const s of sides){
        const x=c+18*cos(t)*s,y=b+5*sin(t)*s
        for(const d of sides)line(c+s*3*cos(t),b+s*3*sin(t),x,y+2*d)
      }
    })
    scene('nebel','Spiralgalaxie',(_,t)=>{
      spark(c,b,3)
      for(let j=0;j<4;j++)for(let k=3;k<38;k++){
        const a=t/4+j*PI/2+k*.09
        dot(c+.54*k*cos(a),b+.135*k*sin(a))
        if(k%5===1)dot(c+.53*k*cos(a+.17),b+.15*k*sin(a+.17))
      }
    },6)
    scene('nova','Supernova',i=>{
      sky(i);spark(c,b,max(1,3-floor(i/6)))
      for(let k=0;k<24;k++){
        const a=k*tau/24,r=2+(i/6)**2*(k%3+1)*.52
        line(c+r*cos(a),b+r*sin(a),c+1.35*r*cos(a),b+1.35*r*sin(a))
      }
    })
    scene('erde','Blauer Planet',i=>{
      sky(i);oval(c,5,5)
      const map=['..###....###########....','#####...#####...###...##','..##....##########.....#','...#......###..##.......','....###..####..#..#.....','....###...##......###...','....##....##.....#####..','....#.............###...','.....##########.........']
      for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)
        if(x*x+y*y<19&&map[4+y][(i+x+24)%24]==='#')dot(c+x,5+y)
    },6)
    scene('sonnenwind','Sonnensturm',(i,t)=>{
      for(let y=0;y<h;y++)line(0,y,5-abs(b-y)**2*.2,y)
      for(let j=0;j<6;j++){
        const x=6+(i+7*j)%24,y=b+1.8*sin(t+j)+j-3
        line(x-2,y,x,y)
      }
      oval(w-7,b,3)
      for(const s of sides)path(w-14,b,w-12,b+3*s,w-8,b+5*s,w-2,b+5*s)
    })
    scene('spiegel','Goldspiegel im All',(i,t)=>{
      const x=c+round(4*sin(t))
      for(let j=-1;j<=1;j++)for(let k=0;k<3-abs(j);k++){
        const u=x+4*(k-1)+abs(j)*2
        stamp(u-1,4+j*3,'.#/###/.#')
      }
      path(x-6,8,x+6,8,x+12,base,x-12,base,x-6,8)
      sky(i);spark(x+3,4,1+floor(i/4)%3)
    })
    scene('gurt','Asteroidengürtel',i=>{
      for(let j=0;j<9;j++){
        const x=(j*13-i*2*(1+j%2)+144)%48-2
        stamp(x,(j*5)%9,j%3?'.##/###/.#':'.###/#..##/##..#/.###')
      }
    })
    scene('sternbild','Großer Wagen',i=>{
      // Trace a travelling window across the seven fixed stars.
      const stars=[[4,2],[9,1],[14,2],[20,5],[25,9],[35,8],[38,3],[20,5]]
      for(let j=0;j<7;j++){
        const [x,y]=stars[j],[u,v]=stars[j+1]
        const d=(i+24-2*j)%24
        const start=min(1,max(0,(d-17)/3)),end=min(1,d/2)
        if(start<end)line(x+(u-x)*start,y+(v-y)*start,x+(u-x)*end,y+(v-y)*end)
        spark(x,y,d<4?3:d<18?2:1)
      }
      for(let j=0;j<5;j++)dot(round(w*(j/5+i/24))%w,base-j%2)
    },6)
    scene('sonde','Vorbeiflug am Gasriesen',(i,t)=>{
      const x=5+round(11-11*cos(t))
      for(let y=0;y<h;y++){
        const left=w-12+round((b-y)**2*.16)
        dot(left,y)
        if(y%3)line(left+2+sin(t+y),y,w-1,y)
      }
      if(i<14)oval(w-4+3*sin(t),5,2,1)
      stamp(x,2,'....#/#...#/.#######/..##..###/.#######/#...#/....#')
      line(x-3,5,x+4,5)
    })
    scene('staub','Marswirbelwind',(i,t)=>{
      rocks(0)
      for(let j=0;j<9;j++){
        const x=c+8*cos(t)+2*sin(j*.7+2*t),d=6-j*.55
        line(x-d,j,x+d,j)
        dot(x+d*cos(j-t*4),j,0)
      }
      dot(c+10*cos(t),9)
    })
    scene('gleiter','Rückkehr zur Erde',(i,t)=>{
      for(let x=0;x<w;x++)dot(x,base-2+(x-c)**2*.006)
      const x=c+round(6*cos(t)),y=2+round(sin(t))
      stamp(x-7,y,'##..###/.########/..##..#######/.##############/##..#####')
      for(let j=0;j<3;j++)line(x-9-(i+3*j)%7,j+y+1,x-7,j+y+1)
    })
    scene('zeppelin','Schwebende Wolkenstadt',(i,t)=>{
      const y=round(1+sin(t))
      stamp(c-10,y,'......#......#/....#.#.##...##/..#.########.##../#####################/..#################...../.....###########/.........###/..........#')
      for(let j=0;j<6;j++){
        const x=(j*8+48-2*i)%48
        line(x,base-j%2,x+j%4+2,base-j%2)
      }
    },6)
    scene('zeit','Raumzeitkrümmung',(_,t)=>{
      const u=c+9*cos(t)
      for(let x=0;x<w;x++){
        const d=6/(1+.08*(x-u)**2)
        for(let j=0;j<4;j++)dot(x,2+j*2+d*.54)
        if(x%5===0)line(x,2+d*.54,x,8+d*.54)
      }
      oval(u,3,2);dot(u,3)
    })
  }

  function research({w,h,cx:c,cy:b,base,line,dot,spark,stamp,bar,sky,path,oval,pack}){
    const scene=pack('Forschung','labor')
    // From one drop to a glimpse of a miniature world.
    scene('tropfen','Unter der Pipette',(i,t)=>{
      const x=c+round(2*cos(t))
      stamp(x-2,0,'..###/.####/###/.#')
      const d=(i%12)/12
      if(d<.8)stamp(x-2,3+6*d*d,'.#/###/.#')
      else for(const s of sides)dot(x+s*(i%12-6),7)
      path(c-15,8,c-12,base,c+12,base,c+15,8,c-15,8)
      for(let j=0;j<4;j++)dot(c-9+j*6,9)
    })
    scene('mikroskop','Feintrieb',(i,t)=>{
      const y=round(.5+.5*cos(t))
      stamp(c-12,y,'..#####/...###/....###/.....###/......###/.......##')
      stamp(c-10,base-3,'##########/...###/..###/#############')
      path(c-7,3,c-11,4,c-11,8,c-8,9)
      oval(c+10,b,5)
      for(let j=0;j<6;j++){
        const a=t+j*1.7,r=1+j*.48
        dot(c+10+r*cos(a),b+r*sin(a))
        if(j%2)dot(c+10+r*cos(a)+1,b+r*sin(a))
      }
    },6)
    scene('plankton','Rädertierchen',(i,t)=>{
      const x=c-5+round(4*cos(t))
      stamp(x-7,2,'........######/.....###..##.##/..###...#....##/##...##....#.##/..###...#....##/.....###..##.##/........######')
      for(let j=-4;j<=4;j++)line(x+7,5+j*.7,x+10+sin(t*3+j),5+j+.9*cos(t*3+j))
      for(let j=0;j<6;j++)dot(w-1-(i+4*j)%11,(j*7)%h)
    })
    scene('zellen','Zellteilung',(_,t)=>{
      const gap=round(4.5-4.5*cos(t))
      for(const s of sides){
        const x=c+s*gap
        oval(x,b,5-gap*.16,4);bar(x-1,b-1,3,3);dot(x,b,0)
        if(gap<4)line(c,b+s*4,x,b+s*4)
      }
    },6)
    // An optics bench: a ray, a prism, a mirror and a focus.
    scene('licht','Lichtgeschwindigkeit',i=>{
      stamp(1,2,'..#######/###########/#..########/###########/#..########/###########/..#######')
      for(let j=0;j<3;j++){
        const x=12+(2*i+16*j)%48
        line(x,5,x+6,5);spark(x+6,5,2)
      }
      line(w-2,0,w-2,base)
    })
    scene('spektrum','Spektralfächer',(i,t)=>{
      path(c-9,base,c,0,c+9,base,c-9,base)
      line(0,7,c-6,7);line(c-6,7,c+4,4);spark(c+4,4,1+i%3)
      for(let j=-2;j<=2;j++)line(c+4,4,w-1,b+j*(2.1+.45*sin(t)))
    })
    scene('spiegel','Spiegelkabinett',(i,t)=>{
      line(3,0,w-4,0);line(3,base,w-4,base)
      for(let x=0;x<w;x++){
        const y=1+abs((x+4)%16-8)
        if((x+48-i*2)%12<8)dot(x,y)
      }
      const u=i*2
      spark(u,1+abs((u+4)%16-8),2)
    })
    scene('fokus','Brennpunkt',(_,t)=>{
      const x=c+round(5*sin(t))
      oval(x,b,2,5)
      for(let k=-2;k<=2;k++)path(0,b+k*2,x,b+k*2,c+12,b,w-1,b-k*2)
      spark(c+12,b,2)
    })
    scene('magnet','Eisenspäne',(i,t)=>{
      stamp(3,1,'..##########/.###########/###/###/###/###/###/.###########/..##########')
      for(let k=0;k<16;k++){
        const d=1-.46*(1-cos(t))
        const x=17+(k*7%25)*d,y=k%2?1:9
        line(x,y+(k%7-3)*d,x+1,y+(k%5-2)*d)
      }
    })
    scene('wiege','Kugelstoßpendel',(_,t)=>{
      line(c-16,0,c+16,0)
      for(let j=-2;j<=2;j++){
        const a=abs(j)===2?j*.55*max(0,sin(t)*Math.sign(j)):0
        const x=c+j*4,u=x+8*sin(a),v=8*cos(a)
        line(x,0,u,v);stamp(u-1,v-1,'.#/###/.#')
      }
    })
    scene('atom','Elektronenwolke',(_,t)=>{
      spark(c,b,2)
      for(let j=-1;j<=1;j++){
        const plot=(a,r)=>{const x=14*cos(a);spark(c+x,b+2*sin(a)+j*x*.32,r)}
        for(let k=0;k<24;k++)plot(k*tau/24,1)
        plot(t+2*j,2)
      }
    })
    scene('waage','Feinwaage',(_,t)=>{
      path(c-4,base,c,3,c+4,base,c-4,base)
      const tilt=2*sin(t)
      line(c-13,3-tilt,c+13,3+tilt)
      for(const d of sides){
        const x=c+d*13,y=3+d*tilt
        path(x-4,y+4,x,y,x+4,y+4,x-4,y+4)
        line(x-2,y+5,x+2,y+5)
      }
    })
    scene('wirbel','Rührfisch',(i,t)=>{
      path(c-9,0,c-9,9,c-8,base,c+8,base,c+9,9,c+9,0,c+12,0)
      for(let k=-8;k<=8;k++)dot(c+k,2+4*(1-abs(k)/8)**2+sin(t*3+k*.8))
      line(c-5*cos(t*2),8,c+5*cos(t*2),8)
      for(let k=0;k<4;k++)line(c-8,k*2+1,c-6,k*2+1)
    })
    scene('pendel','Foucault-Pendel',(_,t)=>{
      const x=c+14*cos(t),y=8+1.5*sin(t)
      line(c-1,0,x,y);line(c+1,0,x,y);stamp(x-2,y-2,'.###/#####/#####/.###')
      line(c-6,0,c+6,0)
      for(let j=0;j<16;j++)dot(c+18*cos(j*PI/8),8+2*sin(j*PI/8))
    },6)
    scene('kristall','Kristallzucht',(i,t)=>{
      line(4,base,w-5,base)
      for(let j=-2;j<=2;j++){
        const x=c+j*6,y=base-3-round((1+cos(t+j*.6))*(3.5-abs(j)))
        path(x-2,base,x-2,y+2,x,y,x+2,y+2,x+2,base)
        line(x,y+2,x,base)
      }
      sky(i)
    })
    scene('turbine','Windkanal',(i,t)=>{
      for(let j=0;j<4;j++){
        const a=t+j*PI/2
        path(14,5,14+5*cos(a),5+5*sin(a),14+4*cos(a+.6),5+4*sin(a+.6),14,5)
      }
      for(let j=0;j<6;j++){
        const x=20+(i+j*7)%24,y=1+(j%3)*4
        line(x,y,x+3,y)
      }
      for(let y=1;y<h;y+=2)dot(4,y)
    })
    scene('induktion','Induktionsspule',(i,t)=>{
      const x=c-11+round(7*sin(t))
      bar(x-4,4,8,3);dot(x-2,5,0);line(x+4,5,x+10,5)
      for(let j=0;j<4;j++)oval(c+3*j,b,1,4)
      line(c+10,b,w-9,b);oval(w-6,b,2)
      if(abs(cos(t))>.5)spark(w-6,b,3)
    })
    scene('funke','Funkenstrecke',i=>{
      for(const s of sides){
        const x=c+s*11
        oval(x,b,2);line(x+s*2,b,x+s*9,b);line(x+s*8,2,x+s*8,8)
      }
      if(i%8<6){
        let y=b
        for(let j=-9;j<9;j+=3){
          const v=j===6?b:b+3*sin(j+i*2)
          line(c+j,y,c+j+3,v);y=v
        }
      }else spark(c+8,b,2)
    })
    scene('sonar','Echo im Messbecken',(i,t)=>{
      stamp(2,2,'###/#####/#.###/#.###/#.###/#####/###')
      for(let j=0;j<3;j++){
        const d=(i*3+j*24)%72,x=8+min(d,72-d)*.75
        for(let y=-4;y<=4;y++)dot(x+(d<36?-1:1)*y*y*.14,b+y)
      }
      path(w-9,0,w-5,4,w-8,base,w-1,base)
    })
    scene('vakuum','Unter der Glasglocke',(_,t)=>{
      bar(c-11,base-1,23,2)
      path(c-9,8,c-9,4,c-6,1,c+6,1,c+9,4,c+9,8)
      oval(c,5,4+2.5*sin(t),2+sin(t));line(c-10,7,3,7);line(3,7,3,2)
      line(1,2+sin(t*3),5,2+sin(t*3))
    })
    scene('pendelschreiber','Seismograf',i=>{
      stamp(1,0,'#########/..##...##/..##...##/..##...##/..##...##/..#######/......##')
      for(let x=9;x<w;x++){
        const d=(x+2*i)%24
        dot(x,6+sin(d*2.35)*(d<9?4:1))
      }
      line(0,base,w-1,base)
    })
    scene('thermometer','Temperaturkurve',(_,t)=>{
      const tip=round(c+(c-7)*sin(t))
      oval(5,b,3)
      path(8,b-2,w-5,b-2,w-3,b,w-5,b+2,8,b+2)
      bar(4,b-1,3,3)
      for(let x=8;x<=tip;x++)line(x,b-1,x,b+1)
      for(let x=10;x<w-3;x+=3)line(x,1,x,x%2?2:1)
      stamp(tip-2,base-2,'..#/.###/#####')
    })
    scene('pendeluhr','Uhrwerk im Schnitt',(_,t)=>{
      stamp(2,0,'#########/###...###/##.....##/#...#...#/#.......#/#.......#/##.....##/###...###/#########')
      line(6,4,6+3*sin(t),4-3*cos(t))
      line(14,1,w-5,1)
      for(let j=0;j<2;j++){
        const x=21+14*j,y=5+3*cos(t+j*PI)
        line(x,1,x,y);bar(x-2,y,5,3)
      }
    })
    scene('strahlrohr','Teilchenring',(i,t)=>{
      oval(c,b,c-3,5);oval(c,b,c-7,3)
      for(const s of sides){
        const a=s*t
        for(let j=1;j<=6;j++){
          const u=a-j*s*PI/24
          dot(c+(c-5)*cos(u),b+4*sin(u))
        }
        spark(c+(c-5)*cos(a),b+4*sin(a),i%12===0?3:2)
      }
      if(i%12<4)for(let k=0;k<6;k++)dot(c+(c-5)*Math.sign(cos(t))+i%12*cos(k),b+i%12*sin(k))
    })
    scene('solar','Solarauto auf Testfahrt',(i,t)=>{
      const x=c-8+round(4*sin(t)),y=base-4
      stamp(x,y,'..#############/.################/###..#######..###/..###.......###/...#.........#')
      line(x+6,y,x+8,y-3);bar(x,y-4,15,2)
      for(let j=1;j<15;j+=3)dot(x+j,y-4,0)
      spark(5,2,2+i%2);line(8,3,x-1,2)
      for(let j=0;j<4;j++)dot((j*12+48-2*i)%48,base)
    })
  }

  function optics({w,h,cx:c,cy:b,base,line,dot,spark,stamp,bar,sky,path,oval,pack}){
    const scene=pack('Illusionen','optik')
    // Kinetic installations. Integer frequencies travel a whole number of
    // turns so that the last frame runs straight into the first.
    scene('pendel','Pendelschlange',(_,t)=>{
      for(let j=0;j<10;j++){
        const x=c-18+j*4,y=b+4*cos((j+1)*t)
        stamp(x-1,y-1,'.#/###/.#')
      }
    },5)
    scene('band','Möbiusband',(_,t)=>{
      for(const s of sides)for(let k=0;k<160;k++){
        const a=tau*k/160
        dot(c+(16+s*4*cos(a/2+t))*cos(a),b+3*sin(a)+s*2*sin(a/2+t))
      }
    })
    scene('ringe','Schwebende Reifen',(_,t)=>{
      for(let j=0;j<5;j++)oval(c+(j-2)*8,b,.5+3.5*abs(cos(t+j*.6)),4)
    })
    scene('kreise','Die rollende Gerade',(_,t)=>{
      // Each bead travels a diameter. Together they trace a rolling circle.
      oval(c,b,c-2,5)
      for(let j=0;j<10;j++){
        const a=j*PI/10,d=cos(t-a)
        spark(c+(c-3)*d*cos(a),b+4*d*sin(a),j%3===0?2:1)
      }
    },6)
    scene('raum','Fluchtpunkt',(_,t)=>{
      const x=c+10*sin(t),y=b+2*cos(t)
      for(const s of sides){
        for(let j=0;j<=6;j++)line(x,y,j*w/6,b+s*6)
        for(let j=0;j<3;j++){
          const r=((t/tau+j)/3)**2
          line(x*(1-r),y*(1-r)+r*(b+6*s),x+(w-x)*r,y*(1-r)+r*(b+6*s))
        }
      }
    })
    scene('boden','Schachbrettwölbung',(_,t)=>{
      for(let x=0;x<w;x++)for(let y=0;y<h;y++){
        const d=hypot(x-c-11*sin(t),y-b),z=1+.8*max(0,1-d/8)**2
        if((floor((x-c)/4*z)+floor((y-b)/3*z))%2)dot(x,y)
      }
    },6)
    scene('korridor','Schraubengang',(_,t)=>{
      for(let j=1;j<=6;j++){
        const a=t/4+j*.33
        const points=[]
        for(let k=0;k<=4;k++)points.push(c+j*3.7*cos(a+k*PI/2),b+j*sin(a+k*PI/2))
        path(...points)
      }
    },6)
    scene('treppe','Endlose Treppe',i=>{
      for(let j=-1;j<12;j++){
        const x=j*4-i%4,y=8-((j+12-floor(i/4))%6)*1.5
        path(x,y,x+4,y,x+4,y-1)
        line(x,y+3,x+4,y+3)
      }
    },6)
    scene('moire','Moiré im Doppelgitter',(_,t)=>{
      for(let x=0;x<w;x++)for(let y=0;y<h;y++)
        if((x%4===0)!==(round(x+(y-b)*sin(t)+5*cos(t))%4===0))dot(x,y)
    },6)
    scene('iris','Iris aus Speichen',(_,t)=>{
      for(let j=0;j<16;j++){
        const a=j*PI/8+t/2,r=2+cos(t*2)
        line(c+3*r*cos(a+.6),b+r*sin(a+.6),c+21*cos(a),b+6*sin(a))
      }
    })
    scene('faden','Fadengrafik',(_,t)=>{
      for(let j=0;j<10;j++){
        const u=(j/10+t/tau)%1
        line(u*w,0,w-1,u*h);line(w*(1-u),base,0,h*(1-u))
      }
    },6)
    scene('linsen','Tanzende Tropfen',(_,t)=>{
      for(let x=0;x<w;x++)for(let y=0;y<h;y++){
        let field=0
        for(let j=0;j<3;j++){
          const a=t+2*j*PI/3
          field+=13/(1+(x-c-13*cos(a))**2+(y-b-3*sin(a*2))**2)
        }
        if(field>1&&field<4)dot(x,y)
      }
    })
    scene('schatten','Schatten im Gitter',(_,t)=>{
      const u=c+14*cos(t),v=b+2*sin(2*t)
      for(let x=0;x<w;x++)for(let y=0;y<h;y++){
        const r=hypot(x-u,y-v)
        if((x%3===0)!==(r<4)||abs(r-5)<.3)dot(x,y)
      }
    })
    scene('knoten','Kleeblattknoten',(_,t)=>{
      for(let j=0;j<150;j++){
        const a=tau*j/150,r=3.7+1.6*cos(a*3+t)
        dot(c+3.8*r*cos(a*2),b+r*sin(a*2))
      }
    })
    scene('fasern','Glasfaserbündel',(_,t)=>{
      for(let j=-4;j<=4;j++){
        const y=b+j
        for(let x=0;x<w;x++)dot(x,b+j*.11+(y-b)*((x-c)/c)**2+1.5*sin(t+(x+j)/6))
      }
    })
    scene('schwarm','Schwarm im Takt',(_,t)=>{
      for(let j=0;j<60;j++){
        const a=j*2.4+t
        dot(c+18*sin(a*2+t),b+4*cos(a*3+j*.08))
      }
    })
    scene('vase','Profile oder Vase?',(_,t)=>{
      const shape=[8,8,4,4,7,9,10,9,4,4,8,8]
      for(let y=0;y<h;y++){
        const r=shape[y]+round(2*cos(t))
        for(const s of sides)line(c+r*s,y,c+(r+3)*s,y)
      }
      if(sin(t)>0)for(const d of sides)dot(c+11*d,2)
    },6)
    scene('lichtuhr','Lichtuhr',i=>{
      // A bright pulse bounces between the mirrors. The reflected trail
      // follows the same path one step behind, including at the seam.
      const at=k=>{
        const u=(k+24)%24
        return [c-18+3*min(u,24-u),b+4*abs((u%4)-2)-4]
      }
      for(const d of sides)line(c-19,b+d*5,c+19,b+d*5)
      for(let j=0;j<6;j++)line(...at(i-j),...at(i-j-1))
      const [x,y]=at(i)
      spark(x,y,2)
      if(i%2===0)for(const d of sides)line(x+d*2,y,x+d*4,y-Math.sign(y-b))
    },6)
    scene('schlinge','Rotierende Kettenglieder',(_,t)=>{
      for(let j=0;j<6;j++){
        const a=t+j*PI/2
        oval(c+7*j-18,b,5,1+3*abs(sin(a)))
      }
    })
    scene('trichter','Strudel von oben',(_,t)=>{
      for(let k=0;k<200;k++){
        const a=t+k*.1,r=k/200
        dot(c+21*r*cos(a),b+5*r*sin(a))
      }
    })
    scene('spalt','Doppelspalt',(_,t)=>{
      for(let x=0;x<w;x++)for(let y=0;y<h;y++){
        const f=d=>cos(hypot(x-c+d,y-b)*1.2-t)
        if(f(-7)+f(7)>.9)dot(x,y)
      }
    },6)
    scene('bruecke','Federbrücke',(_,t)=>{
      for(let j=0;j<11;j++){
        const x=c-20+j*4,y=5+3*sin(j*PI/10)*cos(t)
        line(x,0,x,y);bar(x-1,y,3,2)
      }
    })
    scene('speichen','Rückwärtsrad',(_,t)=>{
      for(const s of sides){
        const x=c+11*s
        oval(x,b,5)
        for(let j=0;j<7;j++){
          const a=j*tau/7+t*(3+s)
          line(x,b,x+5*cos(a),b+5*sin(a))
        }
      }
    },6)
    scene('tuch','Wellende Stoffbahn',(_,t)=>{
      for(let j=0;j<4;j++)for(let x=3;x<w-3;x++){
        const y=2+j*2+2*sin(t+x*.26+j*.5)
        dot(x+3-j*2,y);if(x%5===0)dot(x+2-j*2,y+1)
      }
    })
    scene('magie','Wandernde Lücke',i=>{
      for(let j=0;j<12;j++){
        const a=j*PI/6
        if(j!==floor(i/2))stamp(c+18*cos(a)-1,b+4*sin(a)-1,'.#/###/.#')
      }
      spark(c,b,2)
    })
  }
  globalThis.drawDiscovery=kit=>{
    const pen=tools(kit)
    space(pen)
    research(pen)
    optics(pen)
  }
})()
