// Original miniature shows. The first eight scenes of each collection form
// two four-part stories. All motion is drawn on the badge's own pixel grid.
(() => {
  globalThis.drawShowtime=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {sin,cos,abs,round,floor,max,min,PI}=Math
    const tau=2*PI, bottom=h-1
    const collection=(theme,prefix)=>(id,name,draw,speed=7,n=24)=>
      loop(prefix+'-'+id,name,speed,n,draw,theme)
    const stamp=(x,y,s)=>sprite(x,y,s.split('/'))
    const both=draw=>{draw(-1);draw(1)}
    const clamp=u=>min(1,max(0,u))
    const arch=u=>4*clamp(u)*(1-clamp(u))
    function ring(x,y,r,ry=r){
      const n=Math.ceil(max(r,ry)*8)
      for(let j=0;j<n;j++)dot(x+r*cos(tau*j/n),y+ry*sin(tau*j/n))
    }
    function box(x,y,a,b){
      line(x,y,a,y);line(x,b,a,b);line(x,y,x,b);line(a,y,a,b)
    }
    function flash(x,y,age){
      if(age<0||age>5)return
      for(let j=0;j<8;j++){
        const a=j*PI/4
        dot(x+(2+1.6*age)*cos(a),y+(2+age)*sin(a))
      }
    }
    function glint(x,y,t){
      spark(x,y,cos(t)>.7?2:cos(t)>-.5?1:0)
    }
    function bunting(left,right,y,t){
      for(let j=left;j<=right;j++){
        const v=round(y+1.5*sin((j-left)/(right-left)*PI))
        dot(j,v)
        if((j-left)%5===1)stamp(j-1,v+1,sin(t+j*.2)>0?'###/.#':'###/..#')
      }
    }
    function ball(x,y){stamp(x-1,y-1,'.#/###/.#')}

    const fair=collection('Jahrmarkt','kirmes')
    fair('tor','Lichterbogen',(i,t)=>{
      const gap=round(11*(1-cos(t))/2)
      both(s=>{
        for(let j=0;j<18;j++){
          const y=round((j/17)**2*4)
          dot(cx+s*j,y);if((j+floor(i/2))%3)dot(cx+s*j,y+1)
        }
        stamp(cx+17*s-1,4,'###/#.#/###/#.#/###/#.#/###')
        for(let j=gap+1;j<16;j++){
          dot(cx+s*j,6);dot(cx+s*j,10)
          if(j%3===0)line(cx+s*j,6,cx+s*j,10)
        }
        glint(cx+20*s,1,t*2+s)
      })
      spark(cx,4,2)
    })
    fair('achterbahn','Berg und Tal',(i,t)=>{
      const y=x=>6+round(3*cos(tau*x/w*2))
      for(let x=0;x<w;x++){
        dot(x,y(x))
        if(x%5===1)line(x,y(x),x,bottom)
      }
      for(let j=0;j<3;j++){
        const x=(round(w*i/24)+w-j*5)%w,v=y(x)
        for(const a of [x-w,x,x+w])stamp(a-1,v-3,'.#/###/###')
      }
    },8)
    fair('wildwasser','Wildwasserbahn',i=>{
      const x=round(5+35*i/24),y=min(9,max(4,4+round((x-11)/2)))
      line(0,5,11,5);line(11,5,21,10);line(21,10,w-1,10)
      for(let j=1;j<18;j+=5)line(j,min(9,5+max(0,j-11)/2),j,bottom)
      stamp(x-4,y-3,'..#..#/#.####.##/#########/..#####')
      for(let j=0;j<10;j++){
        const f=(i-10-j%4)/10
        if(f>=0&&f<1)dot(22+(j%2?1:-1)*f*(8+j),9-(6+j%4)*arch(f))
      }
    },8)
    fair('riesenrad','Riesenrad',(i,t)=>{
      line(cx-8,bottom,cx,5);line(cx+8,bottom,cx,5)
      ring(cx,5,8,4)
      for(let j=0;j<6;j++){
        const a=t/3+j*PI/3,x=cx+9*cos(a),y=5+4*sin(a)
        line(cx,5,x,y);stamp(x-1,y,'###/##')
      }
      both(s=>{
        const x=cx+s*16
        stamp(x-4,bottom-4,'....#/...###/.#######/##.#.#.##/##.#.#.##')
        glint(x,2,2*t+s)
      })
    },6)
    fair('bude','Losbude',(i,t)=>{
      const x=cx-13
      line(x,0,x+26,0);line(x,8,x+26,8)
      for(let j=0;j<7;j++){
        stamp(x+j*4,1,(floor(i/3)+j)%2?'###/.#':'#.#/.#')
        dot(x+j*4,10)
      }
      both(s=>line(cx+12*s,2,cx+12*s,10))
      const a=cx-6+round(5*sin(t))
      stamp(a,4,'#####.#######/#...#.#.#...#/#####.#######')
      if(i>10&&i<20)spark(a+15,5,2)
    })
    fair('dosen','Dosenwerfen',i=>{
      const age=max(0,i-12)
      for(let j=0;j<3;j++)for(let k=0;k<=j;k++){
        const d=2*k-j
        stamp(cx+7+3*d-1+age*(d+.6),3*j+age*(age-4+j)*.16,'###/#.#/###')
      }
      line(cx-4,9,cx+19,9)
      if(i<14)ball(2+i*2,8-5*arch(i/17))
      flash(cx+6,5,i-12)
    })
    fair('lukas','Hau den Lukas',i=>{
      const x=cx+7,a=PI/2*clamp((i-3)/5)
      stamp(x-3,0,'..###/.#####/#######/...#')
      line(x-1,4,x-1,10);line(x+1,4,x+1,10)
      for(let j=4;j<=10;j+=2)dot(x+3,j)
      line(x-7,10,x,10)
      stamp(x-2,9-5*arch((i-8)/12),'#####')
      const u=x-15+9*sin(a),v=8-7*cos(a)
      line(x-16,9,u,v);stamp(u-2,v-1,'#####/#####/#####')
      flash(x,2,i-14)
    })
    fair('teddy','Gewinnbär',(i,t)=>{
      const y=round(1-cos(t))
      line(cx,0,cx,y)
      stamp(cx-6,y,'.###.....###/#############/..##.###.##/..#########/...##...##/.###########/###..###..###/...#######/..###...###')
      both(s=>{
        line(cx+8*s,0,cx+13*s,4)
        line(cx+13*s,4,cx+16*s,0)
        glint(cx+14*s,8,t*2+s)
      })
      if(i===14)line(cx-3,y+2,cx+3,y+2)
    },6)
    fair('scooter','Autoscooter',(i,t)=>{
      line(0,0,w-1,0);line(0,bottom,w-1,bottom)
      both(s=>{
        const x=cx+s*round(5+11*abs(cos(t)))
        line(x+s*3,0,x+s*3,6)
        stamp(x-4,bottom-6,'....##/...###/..#####/.#######/#########/.##...##')
      })
      flash(cx,6,i%12-6)
    },8)
    fair('ketten','Kettenkarussell',(i,t)=>{
      stamp(cx-7,0,'.....#####/..###########/###############')
      line(cx,2,cx,bottom);line(cx-4,bottom,cx+4,bottom)
      for(let j=0;j<5;j++){
        const a=t+j*tau/5,x=cx+16*cos(a),y=7+2*sin(a)
        line(cx+7*cos(a),2,x,y)
        stamp(x-1,y,'#.#/###')
      }
    },7,28)
    fair('turm','Freifallturm',(i,t)=>{
      both(s=>{
        line(cx+s*3,0,cx+s*3,10)
        for(let j=0;j<10;j+=4)line(cx+s*3,j,cx-s*3,j+4)
      })
      const y=round(i<14?9-7*i/14:2+7*clamp((i-15)/5)**2)
      line(cx-10,y,cx+10,y);line(cx-9,y+1,cx+9,y+1)
      for(let j=-9;j<=9;j+=3)stamp(cx+j,y-2,'#/#')
      both(s=>glint(cx+13*s,1,3*t+s))
    })
    fair('watte','Zuckerwatte',(i,t)=>{
      line(cx,6,cx,bottom);line(cx+1,6,cx+1,bottom)
      for(let j=0;j<7;j++){
        const a=j*tau/7+t
        const x=cx+round(5*cos(a)),y=3+round(2*sin(a))
        stamp(x-3,y-1,'.#####/#######/.#####')
      }
      for(let j=0;j<4;j++)dot(cx-4+j*2,3+sin(t*2+j),0)
      both(s=>{for(let j=0;j<3;j++)dot(cx+s*(10+((i+8*j)%24)/2),5+4*sin(t+j+s))})
    },6)
    fair('mandeln','Gebrannte Mandeln',(i,t)=>{
      const y=5+sin(2*t)
      stamp(cx-9,y,'###################/.##.............##/..###############/....###########')
      line(cx+7,y,cx+20,2+sin(t))
      for(let j=0;j<6;j++){
        const p=((i+4*j)%24)/24
        stamp(cx-7+j*2+2*sin(t+j),y-1-4*arch(p),'##/.#')
      }
    })
    fair('geisterbahn','Geisterbahn',(i,t)=>{
      stamp(w-16,0,'....#######/..###########/.###..###..###/###############/####..#.#..####/###.........###/##...........##/##...........##/##...........##/##...........##/##...........##')
      const x=round((w+10)*i/24)-10
      stamp(x,5,'..#..#/..#..#/#########/#########/.##...##')
      line(0,10,w-1,10);glint(cx-10,2,t*2)
    })
    fair('schaukel','Schiffschaukel',(_,t)=>{
      both(s=>line(cx+12*s,bottom,cx,0))
      const a=1.1*sin(t),x=cx+14*sin(a),y=8*cos(a)
      both(s=>line(cx,0,x+5*s,y))
      stamp(x-6,y-1,'##.........##/.###########/..#########/....#####')
    },7,28)
    fair('windrad','Minigolfmühle',(i,t)=>{
      const x=cx+6
      stamp(x-5,3,'.....#/....###/...#####/..#######/..##...##/.###...###/.###...###/####...####')
      for(let j=0;j<4;j++){
        const a=t+j*PI/2
        line(x,4,x+7*cos(a),4+4*sin(a))
        line(x+3*cos(a),4+2*sin(a),x+7*cos(a)-sin(a),4+4*sin(a)+cos(a))
      }
      const u=round((w-3)*i/24)
      if(abs(x-u)>2)stamp(u,9,'##/##')
    })
    fair('klopfer','Maulwurfspiel',(i,t)=>{
      for(let j=0;j<3;j++){
        const x=cx-13+13*j,y=round(5*(1-arch((i-8*j)/8)))
        sprite(x-4,3+y,['..#####','.#######','##.###.##','#########','..#####'].slice(0,5-y))
        line(x-5,8,x+5,8);line(x-4,9,x+4,9)
      }
      const u=cx-13+13*floor(i/8),v=round(4*arch(i%8/8))
      stamp(u-2,v,'#####/#####');line(u+2,v,u+8,v-3)
    })
    fair('taler','Münzschieber',(i,t)=>{
      const x=round(5+4*cos(t))
      box(1,2,x+7,4);line(0,8,w-10,8)
      for(let j=0;j<5;j++){
        const a=x+8+5*j
        stamp(a,a>w-11?5+(a-w+11)**2/5:5,'.##/#..#/.##')
      }
      stamp(3+2*sin(t),5,'###/###/###')
    })
    fair('spiegel','Zerrspiegel',(_,t)=>{
      for(let j=0;j<3;j++){
        const x=cx+14*(j-1),a=t+j*2,r=round(3+1.5*sin(a)),q=6-r
        box(x-6,0,x+6,10);ring(x,5,r,q)
        both(s=>dot(x+s,4));line(x-1,6,x+1,6);dot(x+2,5)
      }
    },6)
    fair('angeln','Entenangeln',(i,t)=>{
      const y=round(4*(.5+.5*cos(t)))
      line(cx+8,0,cx,1+y)
      for(let j=-1;j<2;j++){
        const v=j?4+sin(t*2+j):y,x=cx+13*j
        stamp(x-4,v,'....###/....#.##/#...###/.######/..####')
      }
      for(let x=0;x<w;x++)dot(x,9+sin(t*2+x*.7))
    })
    fair('pferde','Pferdekarussell',(i,t)=>{
      stamp(cx-10,0,'.........###/....#############/#####################')
      for(let j=0;j<2;j++){
        const a=t+j*PI,x=cx+round(10*cos(a)),y=3+round(1+sin(2*a+j))
        line(x,2,x,y+1);line(x,y+3,x,10)
        stamp(x-5,y,'.......#/#.....####/.#######.#/..#####/..#...#/.#.....#')
      }
      line(cx-15,10,cx+15,10)
    },6,28)
    fair('rutsche','Spiralrutsche',(i,t)=>{
      const path=f=>[cx+round(13*cos(4*PI*f)),2+round(f*8)]
      for(let j=0;j<3;j++)line(cx-1+j,1,cx-1+j,bottom)
      for(let j=0;j<160;j++)dot(...path(j/160))
      const [x,y]=path(i/24)
      stamp(x-2,y-2,'..##/####')
      both(s=>glint(cx+s*17,3,t+s))
    })
    fair('tonne','Drehtonne',(i,t)=>{
      ring(cx,5,9,5);ring(cx,5,7,4)
      for(let j=0;j<6;j++){
        const a=t+j*PI/3
        line(cx+7*cos(a),5+4*sin(a),cx+12*cos(a),5+5*sin(a))
      }
      const x=cx+round(3*sin(t))
      stamp(x-2,3,'..#/#.#.#/.###/..#/.#.#')
      line(x,6,x+round(3*cos(t)),8)
    })
    fair('wirbel','Kirmeswirbel',(_,t)=>{
      for(let j=0;j<3;j++){
        const a=t+j*tau/3,x=cx+13*cos(a),y=5+2*sin(a)
        line(cx,6,x,y)
        both(s=>{
          const u=x+s*5*cos(t*3),v=y+s*2*sin(3*t)
          line(x,y,u,v);stamp(u-1,v,'###/.#')
        })
      }
      stamp(cx-3,7,'..###/.#####/#######')
    })
    fair('pfeile','Ballondarts',i=>{
      for(let j=0;j<4;j++){
        const x=cx+8*j-7,y=1+j%2*3
        if(j!==1||i<13)stamp(x-2,y,'.###/#.###/#####/.###/..#/..#')
        else flash(x,y+2,i-13)
      }
      if(i<14){
        const x=round((cx-1)*i/13)
        line(x-9,6,x,6);both(s=>{dot(x-7,6+s);dot(x-1,6+s)})
      }
    })

    const circus=collection('Zirkus','zirkus')
    circus('zelt','Zirkuszelt',(i,t)=>{
      const y=2+round(2*(1+cos(t)))
      line(cx,y-2,cx,y)
      for(let j=1;j<=6;j++)dot(cx+j,y-2+.7*sin(t*3-j*.9))
      both(s=>{
        for(let j=0;j<=16;j++){
          const v=y+round((6-y)*sin(j*PI/32)),x=cx+s*j
          dot(x,v)
          if(j%5<=1&&j>3)line(x,v,x,bottom)
          if(j>2)dot(x,6)
        }
        line(cx,6,cx+s*4,bottom)
        glint(cx+s*18,3,t*2+s)
      })
    },6)
    circus('direktor','Zirkusdirektor',(i,t)=>{
      const x=cx-3
      stamp(x-4,0,'..#####/..#####/#########/..##.##/...###/..##.##/..##.##/...###/..#...#/..#...#/.##...##')
      const a=sin(t),u=x+10+round(4*a),v=4-round(3*a)
      line(x+2,5,u-3,v+2);line(u-5,v+4,u,v)
      line(x-2,5,x-8,3+3*cos(t))
      for(let j=0;j<3;j++)glint(cx+10+j*4,2+3*j,t*2-j)
    })
    circus('jonglage','Drei Bälle',(i,t)=>{
      stamp(cx-3,3,'..###/..#.#/..###/...#/.#####/..###/..###/..#.#')
      both(s=>{
        line(cx+s*2,7,cx+s*6,9)
        line(cx+s*6,9,cx+s*9,7-sin(t*3+s*PI/2))
      })
      for(let j=0;j<3;j++){
        const a=t+j*tau/3
        ball(cx+round(9*cos(a)),6-5*abs(sin(a)))
      }
      bunting(0,7,0,t);bunting(w-8,w-1,0,t)
    },7,28)
    circus('verbeugung','Schlussapplaus',(i,t)=>{
      const a=(1-cos(t))*.65,x=cx+5*sin(a),y=8-5*cos(a)
      both(s=>{
        line(cx,7,cx+3*s,10);line(x,y+1,x+6*s,5+2*cos(t))
        for(let j=0;j<3;j++){
          const u=cx+s*(12+j*4),v=6+round(sin(3*t+j))
          stamp(u-1,v,'###/.#/#.#')
          line(u,v+2,u+2,v+sin(t*3+j))
        }
      })
      line(cx,7,x,y);stamp(x-1,y-2,'###/###/.#')
    })
    circus('seil','Hochseilakt',(i,t)=>{
      const x=round(cx-16*cos(t)),y=7+round(2*abs(sin(t)))
      line(1,7,x,y);line(x,y,w-2,7)
      both(s=>{
        const u=cx+s*(cx-2)
        line(u,5,u,bottom)
        line(x,y-2,x+2*s,y-1-(i+Number(s>0))%2)
      })
      stamp(x-1,y-7,'###/.#/###/.#/.#')
      const tilt=2*sin(3*t)
      line(x-10,y-4-tilt,x+10,y-4+tilt)
    },6,28)
    circus('trapez','Fliegendes Trapez',(_,t)=>{
      const x=cx+round(14*sin(t)),y=round(2+3*cos(t)**2)
      both(s=>{
        line(cx+4*s,0,x+4*s,y);line(x+s,y+2,x+3*s,y)
        line(x,y+3,x+s*2+2*cos(t),y+5)
      })
      line(x-5,y,x+5,y);stamp(x-1,y+1,'###/###/.#/.#')
      both(s=>line(cx+19*s,8,cx+21*s,8))
    },7,28)
    circus('kanone','Menschliche Kanonenkugel',i=>{
      const recoil=i>=6&&i<9?2:0
      stamp(3-recoil,3,'........###/......######/....#######/..#######/#######/.####/.#..#/.####')
      line(0,10,14,10)
      if(i>=6){
        const f=(i-6)/17,x=15+(w-13)*f,y=4+4*f-5*arch(f)
        stamp(x-5,y,'##..../..#####.##/##....###')
        line(x-7,y+1,x-10,y+2)
      }
      flash(15,4,i-6)
      bunting(w-10,w-1,0,i*.3)
    },8)
    circus('netz','Im Fangnetz',(_,t)=>{
      const x=cx-7*cos(t),v=round(9*sin(t)**2),y=7+max(0,v-7)
      line(cx-17,6,x,y);line(x,y,cx+17,6)
      for(let j=-16;j<=16;j+=4){
        const u=cx+j,a=u<x?(u-cx+17)/(x-cx+17):(cx+17-u)/(cx+17-x)
        dot(u,7+(y-6)*a)
      }
      stamp(x-4,min(y-3,v),'......###/..#######/##..#')
      both(s=>line(cx+s*17,4,cx+s*17,10))
    })
    circus('feuer','Feuerspucker',(i,t)=>{
      stamp(4,2,'..###/.##.##/.#####/..###/..##/.####/##..##/#....#/##...##')
      const n=round(14-12*cos(t))
      for(let j=0;j<n;j++){
        const a=j/n,y=4+sin(t*3-j*.6),r=sin(a*PI)*n/8
        line(11+j,y-r,11+j,y+r)
        if(r>1.8)dot(11+j,y,0)
      }
      for(let j=0;j<3;j++)dot(12+n+j*2,3+2*sin(t*3+j))
    })
    circus('clown','Clownsnase',(i,t)=>{
      stamp(cx-11,0,'.........####/.......########/.####.##......##.####/######...#..#...######/####.#..........#.####/.##..#..........#..##/.....#..........#/......##.#..#.##/.......##.##.##/.........####')
      const r=round(1.5+cos(2*t))
      for(let j=-r;j<=r;j++)line(cx-1-r+abs(j)/2,5+j,cx+r-abs(j)/2,5+j)
      both(s=>{if(i%12<5)flash(cx+s*12,5,i%12)
        glint(cx+s*18,5-s*3,t+s)
      })
    })
    circus('einrad','Einradfahrt',(i,t)=>{
      const x=cx+round(10*sin(t)),a=t*3
      ring(x,8,2);line(x,8,x+2*cos(a),8+2*sin(a))
      stamp(x-1,0,'###/.#/###/.#/###/.#/.#')
      line(x-6,2-sin(a),x+6,2+sin(a))
      both(s=>line(x+s,4,x+s*2*cos(a),7+s*sin(a)))
      for(let u=0;u<w;u++)if(u%4!==0&&abs(u-x)>3)dot(u,10)
    })
    circus('teller','Tellerdreher',(_,t)=>{
      for(let j=0;j<3;j++){
        const x=cx+(j-1)*13,a=2*t+2*j,u=x+2*cos(a),y=1+2*abs(j-1)
        line(x,10,u,y+1);line(x-2,10,x+2,10)
        line(u-5,y-sin(a),u+5,y+sin(a))
        line(u-3,y+1,u+3,y+1)
      }
    })
    circus('pyramide','Menschenpyramide',(i,t)=>{
      for(let j=0;j<3;j++)for(let k=0;k<=j;k++){
        const x=cx+(2*k-j)*6+round((2-j)*sin(t)),y=1+3*j
        stamp(x-1,y,'###/.#/.#')
        both(s=>{
          line(x,y+1,x+4*s,y+(j?1:sin(t*2)))
          line(x,y+2,x+s*3,y+3)
        })
      }
      both(s=>glint(cx+16*s,2,t*2+s))
    },6)
    circus('kugel','Kugelbalance',(_,t)=>{
      const x=cx+9*sin(t)
      ring(x,7,3)
      for(let k=0;k<3;k++){
        const a=3*t+k*tau/3
        line(x,7,x+3*cos(a),7+3*sin(a))
      }
      stamp(x-1,0,'###/.#/###/#.#')
      line(x-8,2+sin(t*3),x+8,2-sin(t*3))
      both(s=>line(cx+16*s,10,cx+20*s,10))
    })
    circus('reifen','Hula-Hoop',(_,t)=>{
      const x=cx+2*sin(t*3)
      stamp(x-1,0,'###/###/.#/###/.#/.#/.#')
      both(s=>{
        line(x,6,cx+s*3,10);line(x,3,cx+s*6,1)
      })
      ring(x+4*cos(2*t),5+sin(2*t),9,1.3)
      ring(x+3*cos(2*t+.6),7+sin(2*t+.6),8,1)
    })
    circus('leiter','Freie Leiter',(_,t)=>{
      const dx=6*sin(t),x=cx+dx,y=round(1+2*abs(sin(t)))
      both(s=>line(cx+2*s,10,x+2*s,y))
      for(let j=0;j<=3;j++)line(x-2-dx*j/4,y+2*j,x+2-dx*j/4,y+2*j)
      stamp(x-1,y-1,'###/.#/###/#.#')
      line(x-8,y+1+2*cos(t),x+8,y+1-2*cos(t))
      line(cx-8,10,cx+8,10)
    })
    circus('tuch','Luftakrobatik am Tuch',(_,t)=>{
      both(s=>{
        for(let j=0;j<11;j++){
          const x=cx+s*(3+j/3)*sin(t+j*.45)
          dot(x,j);dot(x+1,j)
        }
      })
      const x=cx+6*sin(t),y=5+2*cos(t)
      stamp(x-1,y-1,'###/.#/###')
      both(s=>{
        line(x,y,cx+s*5,y-2);line(x,y+1,x+s*6,y+2+s*sin(t))
      })
    })
    circus('sprung','Sprung durch den Reifen',(i,t)=>{
      const x=cx+round(15*sin(t)),y=round(6-5*cos(t)**2)
      ring(cx,4,4);line(cx,8,cx,bottom);line(cx-4,10,cx+4,10)
      stamp(x-4,y,'..#.....#/#########/..#...##')
      both(s=>line(cx+s*10,10,cx+s*20,10))
      if(abs(x-cx)<4)both(s=>glint(cx+s*7,2,2*t))
    })
    circus('messer','Messerscheibe',(i,t)=>{
      const x=w-10
      ring(x,5,7,5);ring(x,5,4,3);dot(x,5)
      for(let j=0;j<3;j++){
        const a=i-6*j
        if(a<0)continue
        const u=x-3-max(0,8-a)*4,y=2+j*3
        stamp(u-9,y-1,'...#/#.########/...#####')
        flash(x-3,y,a-8)
      }
    },8)
    circus('kraft','Stahl wird krumm',(_,t)=>{
      stamp(cx-4,2,'...###/...#.#/...###/.#######/###...###/..#####/...###/..##.##/###...###')
      const d=4*(.5-.5*cos(t))
      for(let j=-15;j<=15;j++)dot(cx+j,5-d*(1-abs(j/15)))
      both(s=>{
        line(cx+3*s,6,cx+s*10,5-d/3);stamp(cx+9*s-1,4-d/3,'###/###')
      })
    })
    circus('diabolo','Diabolo',(_,t)=>{
      const x=cx+round(10*sin(t)),y=7+sin(2*t)
      both(s=>{
        const u=cx+s*13,v=3+2*cos(2*t+s)
        line(cx+s*20,v+4,u,v);line(u,v,x,y)
        line(x,y,x+s*3,y+2);line(x+s*3,y+2,x+s*3,y-2);line(x+s*3,y-2,x,y)
      })
    })
    circus('rolle','Rola Bola',(_,t)=>{
      const x=cx+4*sin(t),a=2*sin(t+.5)
      ring(x,9,1.5);line(x-11,7-a,x+11,7+a)
      stamp(cx-1,0,'###/.#/###/.#/.#')
      both(s=>{
        line(cx,4,x+s*4,6+s*a*.4)
        line(cx,2,cx+s*8,2-a*s)
      })
      line(cx-17,bottom,cx+17,bottom)
    })
    circus('fuesse','Fußjonglage',(_,t)=>{
      stamp(cx-10,7,'###/#.##########/#############')
      const x=cx+4+5*sin(t),y=3+sin(2*t)
      both(s=>line(cx,8,x+s*3,y+2))
      ring(x,y,6,2)
      for(let j=-3;j<=3;j+=2)dot(x+j,y+sin(3*t+j))
      line(cx-13,10,cx+15,10)
    })
    circus('kobra','Schlangenbeschwörer',(_,t)=>{
      stamp(cx-2,7,'###############/.##.#.#.#.#.##/..###########/...#########')
      for(let j=0;j<6;j++)line(cx+4+4*sin(t+j*.7),j+2,cx+6+4*sin(t+j*.7),j+2)
      stamp(cx+1+4*sin(t),0,'.#######/##.###.##/.#######/..#####')
      stamp(cx-15,2,'..###/..#.#/...######.#.#.#/.###/#####/#...#/#...#')
      glint(cx-7,1,t*3)
    })
    circus('stelzen','Stelzenlauf',(_,t)=>{
      const x=cx+8*sin(t)
      stamp(x-1,0,'###/.#/###/.#/.#')
      both(s=>{
        const u=x+s*5*cos(t*3)
        line(x,2,x+s*6,3+s*sin(t*3))
        line(x,4,u,6);line(u,5,u+s,10-max(0,s*sin(t*3)))
        line(u+s,10-max(0,s*sin(t*3)),u+3*s,10-max(0,s*sin(t*3)))
      })
      both(s=>bunting(cx+s*16-4,cx+s*16+4,0,t))
    })

    const cinema=collection('Kino','kino')
    const caption=(text,x,y=0,font='classic')=>{
      const {pixels,width}=ledText({text,font,spacing:1},h)
      pixels.forEach((v,k)=>{if(v)dot(x-floor(width/2)+k%width,y+floor(k/width))})
    }
    function reel(x,y,r,t){
      ring(x,y,r);dot(x,y)
      for(let j=0;j<4;j++){
        const a=t+j*PI/2
        dot(x+(r-1.6)*cos(a),y+(r-1.6)*sin(a))
      }
    }
    cinema('klappe','Filmklappe',i=>{
      const lift=round(3*(1-clamp((i-6)/5)+clamp((i-17)/7)))
      for(let k=0;k<23;k++){
        const x=cx-11+k,y=3-round(lift*k/22)
        if(k%5<3){dot(x,y);dot(x+1,y+1)}
        if(k%5>1)dot(x,5)
      }
      box(cx-11,6,cx+11,10)
      line(cx-8,8,cx-3,8);line(cx+3,8,cx+7,8)
      flash(cx+13,4,i-11)
      both(s=>glint(cx+18*s,3+s*2,i*.5+s))
    })
    cinema('kamera','Kamerafahrt',(_,t)=>{
      const x=cx+round(10*sin(t))
      reel(x-4,2,2,t);reel(x+2,2,2,t)
      stamp(x-7,4,'############...##/##.......########/############.####/...######.......##/.##......##')
      line(x-7,9,x+5,9);dot(x-5,10);dot(x+3,10)
      for(let j=0;j<w;j+=3)dot(j,bottom)
    },6)
    cinema('schnitt','Filmschnitt',(_,t)=>{
      const d=round(6*max(0,-cos(t)))
      both(s=>{
        for(let j=0;j<17;j++){
          const x=cx+s*(j+1+d)
          dot(x,1);dot(x,6)
          if(j%3){dot(x,2);dot(x,5)}
          if(j%8===0)line(x,2,x,6)
        }
        const u=(1+cos(t))*2
        line(cx+s*(u+1),8,cx-s*u,0)
        ring(cx+s*(u+2),9,1.5)
      })
    })
    cinema('projektor','Filmprojektor',(i,t)=>{
      reel(5,3,3,t);reel(12,3,3,t)
      stamp(3,6,'############..##/###......#######/############..##/..##....##/.##......##')
      const a=w-5
      both(s=>line(20,7+s,a,5+5*s))
      line(a+1,0,a+1,bottom)
      for(let j=0;j<3;j++){
        const x=21+((i+8*j)%24)*(a-21)/24
        dot(x,6+sin(t+j))
      }
    })
    const jewel=(x,y)=>stamp(x-4,y,'.#######/##..#..##/.#######/..#.#.#/...#.#/....#')
    cinema('vitrine','Im Schaukasten',(i,t)=>{
      box(cx-10,0,cx+10,8)
      jewel(cx,2);line(cx-12,9,cx+12,9)
      both(s=>line(cx+9*s,10,cx+11*s,10))
      glint(cx+5,2,t*2)
      const x=round(cx-8+16*i/24)
      for(let j=0;j<3;j++)dot(x+j,4-j)
      both(s=>line(cx+s*19,1,cx+s*(14+5*cos(t)),bottom))
    })
    cinema('dieb','Der Fassadenkletterer',i=>{
      const x=cx-3,y=round(9-9*arch(i/24))
      line(x,0,x,y+1)
      stamp(x-3,y,'.#####/#######/#.###.#/.#####/..###')
      line(x-1,y+4,x-5,y+5+i%2);line(x+1,y+4,x+4,y+6)
      const d=round(13-8*clamp((i-4)/5))
      jewel(x+d,i<10?4:y+2)
      if(i<10)line(x+6,10,x+18,10)
      line(x+3,y+3,x+d-3,i<10?5:y+4)
      for(let j=0;j<3;j++)box(3,j*4,8,j*4+2)
    })
    cinema('spur','Die verlorene Spur',(_,t)=>{
      const x=cx+round(12*sin(t))
      ring(x,4,5,4);line(x+4,7,x+10,10);line(x+4,6,x+11,10)
      for(let j=-2;j<=2;j++){
        const u=cx+j*8,v=j%2?2:5
        if(abs(x-u)<4)stamp(u-2,v-1,'###.#/###.#/##')
        else stamp(u-1,v,'##.#')
      }
    },6)
    cinema('schellen','Handschellen',(_,t)=>{
      const d=round(11+3*sin(t))
      both(s=>{
        const x=cx+s*d
        const gap=max(0,cos(t))*.9
        for(let j=0;j<40;j++){
          const a=j*tau/40
          if(abs(a-PI*1.5)>gap){
            dot(x+6*cos(a),5+5*sin(a))
            dot(x+5*cos(a),5+4*sin(a))
          }
        }
        box(cx+s*(d-7),3,cx+s*(d-5),6)
      })
      for(let j=-1;j<=1;j++)ring(cx+j*(d-6)/1.5,5+(14-d)/2*(1-abs(j)),2,1)
    })
    cinema('karte','Eintrittskarte',(i,t)=>{
      const dx=round(5*(1-cos(t)))
      box(cx-15,0,cx+4,10);caption('KINO',cx-5,0,'tiny')
      const x=cx+6+dx
      for(let j=0;j<5;j++)dot(x,2*j+1)
      box(x+2,0,x+8,10)
      for(let j=0;j<3;j++)line(x+3+j,2+j*3,x+6,2+j*3)
    })
    cinema('saal','Im Kinosaal',(i,t)=>{
      box(cx-15,0,cx+15,6)
      const x=cx+10*sin(t)
      stamp(x-3,1,'###/#.#####/#######/.#...#')
      for(let j=0;j<7;j++){
        const u=cx-19+j*6
        stamp(u,8,'#####/#...#/#...#')
        const rise=(i+24-2*j)%24
        if(rise<14)stamp(u+1,6+Number(rise===0||rise===13),'###/###')
      }
    })
    cinema('vorhang','Vorhang auf',(_,t)=>{
      caption('FILM',cx)
      both(s=>{
        for(let y=0;y<h;y++){
          const a=round((.5-.5*cos(t))*(14+4*sin(y*.3)))
          for(let j=a;j<=cx;j++)dot(cx+s*j,y,Number(j===a||j%4!==2))
        }
      })
    },6)
    cinema('vorspann','Filmstart',(i,t)=>{
      ring(cx,5,8,5);caption(String(4-floor(i/6)),cx)
      const a=4*t-PI/2
      line(cx+4*cos(a),5+3*sin(a),cx+12*cos(a),5+6*sin(a))
      both(s=>{line(cx+s*10,5,cx+s*17,5);dot(cx+s*20,5)})
    },6)
    cinema('streifen','Zelluloid',(i,t)=>{
      for(let x=0;x<w;x++){
        if((x+i)%6<3){dot(x,0);dot(x,10)}
        dot(x,1);dot(x,9)
      }
      for(let j=0;j<6;j++){
        const x=12*j-i
        line(x,1,x,9)
        if(j%2)spark(x+6,5,3)
        else stamp(x+3,3,'.##.##/#######/.#####/..###/...#')
      }
    })
    cinema('ende','Schlussblende',(_,t)=>{
      caption('ENDE',cx)
      const r=round(12+7*cos(t))
      both(s=>{
        for(let j=0;j<=10;j++){
          const x=cx+s*(r-round((j-5)**2*.14))
          dot(x,j);dot(x+s,j)
        }
        glint(cx+s*20,5,t+s)
      })
    },6)
    cinema('licht','Premierenlicht',(_,t)=>{
      both(s=>{
        const x=cx+16*s,u=cx+s*18*sin(t)
        stamp(x-2,8,'#####/.###/#####')
        line(x-1,7,u-4,0);line(x+1,7,u+4,0)
      })
      spark(cx,8,2)
    })
    cinema('rollen','Filmspulen',(_,t)=>{
      both(s=>{
        const x=cx+11*s
        reel(x,5,5,-t)
        ring(x,5,2.7+1.5*s*cos(t))
        line(x,5+2.7+1.5*s*cos(t),cx,10)
      })
      stamp(cx-1,8,'###/#.#/###')
    })
    cinema('stunt','Sprung vom Dach',i=>{
      const p=clamp((i-3)/16),x=7+round((w-15)*p),y=4-4*arch(p)+2*p
      stamp(0,7,'#############/##.###.###.##/##.###.###.##/#############')
      line(w-13,9,w-1,9);line(w-12,10,w-2,10)
      stamp(x-3,y,'....###/#######/..#..#')
      for(let j=0;j<3;j++)dot(x-4-j*2,y+2+j%2)
      flash(w-9,8,i-19)
    },8)
    cinema('fokus','Im Sucher',(_,t)=>{
      const x=cx+11*sin(t),d=4+3*cos(t*2)
      stamp(x-2,3,'.###/#####/#.#.#/#####/.###')
      both(s=>both(q=>{
        const u=x+s*(d+3),v=5+q*4
        line(u,v,u-3*s,v);line(u,v,u,v-q*2)
      }))
      glint(2,2,t*3)
    })
    cinema('ton','Tonangel',(_,t)=>{
      const x=cx+8*sin(t)
      line(0,0,x,2);stamp(x-3,2,'#######/#######')
      both(s=>{
        stamp(cx+s*11-3,5,'..###/..#.#/..###/...#/.#####/#######')
        if(s*sin(t)>.2)for(let j=0;j<3;j++)dot(cx+s*(5+j),6+sin(4*t+j))
      })
    })
    cinema('brille','3D-Brille',(_,t)=>{
      both(s=>{
        const x=cx+8*s
        box(x-6,2,x+6,8);line(x-5,9,x+5,9)
        line(x+s*6,2,x+s*12,0)
        const a=x+round(3*sin(t)+s*.45*cos(2*t))
        line(a-2,7,a+1,3);line(a,7,a+3,3)
      })
      line(cx-2,3,cx+2,3);line(cx-2,4,cx+2,4)
    })
    cinema('preis','Filmpreis',(i,t)=>{
      stamp(cx-6,0,'.....###/.....###/....#####/...##.#.##/....#####/.....###/.....#.#/.....#.#/....##.##/..#########/#############')
      both(s=>{
        for(let j=0;j<3;j++)glint(cx+s*(8+5*j),2+3*j,t*2-j+s)
        line(cx+s*10,10,cx+s*(14+6*cos(t)),0)
      })
    })
    cinema('blitz','Blitzlichtgewitter',i=>{
      for(let j=0;j<3;j++){
        const age=(i+j*8)%24
        const x=cx+(j-1)*14,y=round(4+cos((age-10)*tau/24))
        stamp(x-5,y,'...#####/###########/#..#####..#/#..#...#..#/#..#####..#/###########')
        if(age<4)spark(x-2,y-2,3)
        flash(x-2,y-2,age)
      }
    })
    cinema('regie','Regiestuhl',(_,t)=>{
      const d=round(7+3*cos(t))
      box(cx-d,0,cx+d,3)
      for(let j=0;j<3;j++)dot(cx+j*2-2,1)
      line(cx-d,5,cx+d,5)
      both(s=>{
        line(cx+s*d,0,cx+s*d,5);line(cx+s*d,5,cx-s*d,10)
        line(cx+s*(d-2),10,cx+s*(d+2),10)
        glint(cx+s*15,3,t*2+s)
      })
    })
    cinema('knete','Knettrick',(_,t)=>{
      const r=round(3+5*abs(cos(t))),x=cx+11*sin(t),y=round(5-3*abs(sin(t)))
      for(let j=-r;j<=r;j++){
        const q=round((7-y*.7)*Math.sqrt(1-(j/r)**2))
        line(x+j,9,x+j,9-q)
      }
      both(s=>dot(x+2*s,7,0))
      line(x-r-2,10,x+r+2,10)
    },6)
    cinema('verfolgung','Verfolgungsjagd',(i,t)=>{
      for(let j=0;j<2;j++){
        const x=cx-19+j*21+round((j?2:4)*sin(t+j))
        stamp(x,3,'...#####/..##..###/.###########/#############/.##......##')
        if(!j&&i%4<2)stamp(x+4,1,'###/.#')
      }
      for(let x=0;x<w;x++)if((x+i*2)%8<5)dot(x,9)
    },8)

    const toy=collection('Spielzeug','spiel')
    toy('bahn','Murmelbahn',i=>{
      const a=4,b=w-5
      line(a-2,2,b-2,2);line(b+2,6,a+2,6);line(a-2,10,b+2,10)
      line(a-2,0,a-2,2);line(b+2,2,b+2,6);line(a-2,6,a-2,10)
      for(const offset of [0,6,15]){
        const p=(i+offset)%24,j=floor(p/8),u=min(1,(p%8)/6)
        const x=round(a+(b-a)*(j===1?1-u:u))
        const y=j*4+((p%8)===7?2:0)
        stamp(x-1,y,'###/###')
        if(j>0)dot(x,y-1)
      }
    })
    toy('trichter','Kugeltrichter',i=>{
      ring(cx,3,17,2)
      both(s=>{
        line(cx+s*17,3,cx+s*3,8);line(cx+s*3,8,cx+s*3,10)
      })
      // Stagger the marbles, then let each one fall through the neck.
      for(const offset of [0,11]){
        const p=(i+offset)%24/24,r=1-p
        const x=cx+14*r*cos(2*tau*p),y=3+2*r*sin(2*tau*p)+10*p**4
        for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)
          if(abs(j)+abs(k)<=2)dot(x+j,y+k,0)
        stamp(x-1,y-1,'.##/###/##')
      }
    })
    toy('wippe','Kugelschleuder',i=>{
      const a=clamp((i-6)/3),v=2-4*a
      line(cx-13,7-v,cx+13,7+v)
      stamp(cx-3,7,'...#/..###/.#####/#######')
      ball(cx-12,min(5-v,1+i*.35))
      const p=clamp((i-6)/17)
      ball(cx+11+10*p,5+v+6*p-5*arch(p))
    })
    toy('domino','Dominokette',i=>{
      for(let j=7;j>=0;j--){
        const x=6+j*4,a=(j===7?1.57:1)*clamp((i-4-j*2)/3)*clamp((28-i-j/2)/4)
        for(let k=0;k<3;k++)line(x+k,9,x+k+8*sin(a),9-8*cos(a))
        for(let k=2;k<8;k+=3)dot(x+1+k*sin(a),9-k*cos(a),0)
      }
      ball(min(i+1,6),4+min(4,max(0,i-5)))
      line(1,10,w-2,10)
    },7,28)
    toy('hahn','Badewasser',(i,t)=>{
      stamp(1,0,'..#####/....#/###########/###########/.........##')
      stamp(3,6,'###...............................###/.##...............................##/..##.............................##/...##...........................##/....#############################')
      for(let j=0;j<3;j++)dot(10+j%2,5+(i+j*2)%5)
      const water=round(2-1.6*cos(t))
      for(let j=0;j<water;j++)line(9,9-j,33,9-j)
      for(let j=0;j<4;j++)glint(14+j*6,7-water+sin(t+j),2*t+j)
    })
    toy('blasen','Blasenstab',(i,t)=>{
      ring(10,4,4,3);line(7,6,2,10);line(8,6,3,10)
      for(let j=0;j<4;j++){
        const f=((i+6*j)%24)/24,x=14+f*(w-12),y=5+2*sin(t+j*1.7)+sin(t*2)
        ring(x,y,1+2*f);dot(x-1,y-f)
      }
    })
    toy('ente','Badeente',(_,t)=>{
      const x=cx-9+round(4*sin(t)),y=round(.5+.5*cos(t*2))
      stamp(x,y,'..........####/.........######/.........###.##/.........#########/##........######/.####....#####/.##############/..############/...##########')
      for(let j=0;j<5;j++)dot(x+4+j,y+6+sin(t*2+j*.6),0)
      for(let j=1;j<w-1;j++)dot(j,9.5+.5*cos(t*2+j*.6))
      both(s=>ring(cx+16*s,4+2*sin(t+s),1.5))
    },6)
    toy('taucher','Aufzieh-U-Boot',(i,t)=>{
      const x=cx-11+round(6*sin(t)),y=round(4+cos(t))
      stamp(x,y,'........#####/...################/.####..###..###..###/#####..###..###..####/..##################/....##############')
      stamp(x+9,y-3,'###/#/#')
      line(x+6,y-2,x+6,y)
      both(s=>ring(x+6+s*2*cos(3*t),y-2,1))
      line(x-1,y+2,x-1,y+2+2*sin(t*4))
      for(let j=0;j<3;j++)dot(x-3-j*2,y+2+sin(3*t+j))
    })
    toy('drachen','Flugdrachen',(_,t)=>{
      const x=cx+10+round(6*sin(t)),y=round(3+cos(2*t))
      stamp(x-4,y-2,'....#/..#####/#########/.##.#.##/..#####/...###/....#')
      line(2,10,x-3,y)
      for(let j=0;j<11;j++){
        const v=y+3+sin(3*t-j*.6)
        dot(x-j,v)
        if(j%4===2){dot(x-j-1,v+1);dot(x-j+1,v+1)}
      }
    })
    toy('jojo','Jo-Jo',(_,t)=>{
      const x=cx+9*sin(t),y=5-2*cos(t)
      line(cx-8,0,cx+4,0);line(cx,0,x-3,y)
      ring(x,y,4,3);ring(x+2,y,4,3)
      both(s=>line(x,y,x+s*3*cos(t*3),y+s*2*sin(t*3)))
    })
    toy('pferd','Schaukelpferd',(_,t)=>{
      const tilt=sin(t),x=cx+2*tilt
      stamp(x-8,0,'.............#.#/............####/...........###.###/########...####/.##############/#.###########/...##......##/..##........##')
      for(let j=-14;j<=14;j++)dot(cx+j,10-((j-4*tilt)/9)**2)
      both(s=>line(x+s*5,6,cx+s*7,10-((s*7-4*tilt)/9)**2))
    },6)
    toy('feder','Treppenfeder',i=>{
      const step=w/4
      for(let j=0;j<4;j++){
        line(j*step,j*2+4,(j+1)*step-1,j*2+4)
        line((j+1)*step-1,j*2+4,(j+1)*step-1,bottom)
      }
      const u=i%6/6,k=floor(i/6)
      for(let j=0;j<9;j++){
        const p=clamp(2*u-j/9),x=step*(k+.5+p)
        const y=3+k*2+(k===3?-6:2)*p-(1+k*.7)*arch(p)-j*.23
        ring(x,y,3,1)
        if(k===3)ring(x-w,y,3,1)
      }
    })
    toy('puppe','Marionette',(_,t)=>{
      line(cx-10,0,cx+10,0)
      stamp(cx-2,2,'.###/#.#.#/.###/..#/.###/.###')
      both(s=>{
        const x=cx+s*(8+2*sin(t)),y=5+2*s*cos(t*2)
        line(cx+s*10,0,x,y);line(cx+s,6,x,y)
        line(cx+s,7,cx+s*3,9+s*sin(t*2))
        line(cx+s*3,9+s*sin(t*2),cx+s*5,9+s*sin(t*2))
      })
    })
    toy('kreisel','Brummkreisel',(_,t)=>{
      const x=cx+8*sin(t),y=4+sin(t*2)
      ring(x,y,8,2);line(x,y-2,x+2*sin(3*t),0)
      both(s=>line(x+s*8,y,x+sin(3*t),10))
      for(let j=0;j<5;j++){
        const a=t*3+j*tau/5
        dot(x+6*cos(a),y+sin(a))
      }
      line(cx-12,bottom,cx+12,bottom)
    })
    toy('roboter','Blechkamerad',(i,t)=>{
      const x=cx-6+round(9*sin(t)),y=i%4<2?0:1
      stamp(x,y,'....#...#/...#######/..##.###.##/..#########/....#####/...##.#.##/...#######/....#####')
      both(s=>{
        const u=x+6+6*s
        line(x+6+s*3,y+5,u,4+2*s*sin(3*t))
        stamp(u-1,3+2*s*sin(3*t),'#.#/.#')
        line(x+6+s*2,7,x+6+s*(2+cos(t*3)),10)
      })
      if(i%4<2)glint(x+15,2,t*2)
    })
    toy('boot','Papierschiff',(_,t)=>{
      const x=cx+7*sin(t),y=4+sin(2*t)
      stamp(x-10,y-4,'..........#/.........#.#/........#...#/.......#.....#/###...#.......#...###/.###################/..##....###.....##/...##############')
      for(let j=0;j<w;j++)dot(j,9+sin(j*.45+t*2))
      both(s=>glint(cx+s*17,3,2*t+s))
    })
    toy('trommler','Trommelsoldat',(_,t)=>{
      stamp(cx-6,0,'...#######/...#######/..#########/....#.#.#/....#####/...##.#.##/..#########/.##.#.#.#.##/.###########/...##...##/..###...###')
      both(s=>{
        const y=3+2*s*cos(3*t)
        line(cx+s*4,5,cx+s*9,y)
        line(cx+s*9,y,cx+s*5,y+1)
        if(y>4)glint(cx+s*12,4,t*3+s)
      })
    })
    toy('puzzle','Puzzleteile',(_,t)=>{
      const d=round(4-4*cos(t))
      stamp(cx-9-d,1,'#########/##.....#/#......#..##/#......######/#...........#/#......######/#......#/#......#/########')
      stamp(cx+d,1,'#########/#......##/...##...#/....#...#/....#...#/....#...#/#####...#/#.......#/#########')
      both(s=>glint(cx+s*12,4,t+s))
    })
    toy('windrad','Papierwindrad',(_,t)=>{
      line(cx,5,cx,bottom)
      for(let j=0;j<4;j++){
        const a=t+j*PI/2,x=cx+9*cos(a),y=5+5*sin(a)
        line(cx,5,x,y)
        for(let k=0;k<=4;k++)line(x,y,cx+k*cos(a+.8),5+k*.8*sin(a+.8))
      }
      for(let j=0;j<3;j++){
        const x=cx-20+5*cos(t+j)
        line(x,2+j*3,x+4,2+j*3)
      }
    },6)
    toy('socke','Sockenpuppe',(_,t)=>{
      const y=round(2+2*cos(2*t))
      glint(cx-15,4,t*3);glint(cx+18,5,t-1)
      stamp(cx-9,y,'..###/...#.#/.##############/################/#######')
      stamp(cx-9,7,'######...######/##############/######/######')
      line(cx-9,y+3,cx-9,10);line(cx-4,y+3,cx-4,9)
      both(s=>line(cx+9,6,cx+14,6+s*(4-y)))
    })
    toy('tee','Puppentee',(_,t)=>{
      const y=round(2-2*cos(t))
      stamp(cx-16,y,'......###/....#######/.###########.....##/#..##########..###/#..##############/.##############/....#########/.....#######')
      stamp(cx+4,6,'###########/#.......#.##/#.......#.##/.##########/###########')
      if(y<3)for(let j=0;j<8;j++)dot(cx+2+j,2+y+j*j/14)
      for(let j=0;j<4;j++)dot(cx+11+sin(t*2+j),4-j)
    })
    toy('schachtel','Schachtelpuppen',(_,t)=>{
      const d=round(7-7*cos(t))
      stamp(cx-3,4,'..###/.#.#.#/..###/.#####/###.###/#######/.#####')
      both(s=>{
        const x=cx-5+d*s
        stamp(x,0,'...#####/..#.....#/.##.#.#.##/.##.....##/..#######/.#########/###.###.###/##.#.#.#.##/###.###.###/.#########/..#######')
      })
    })
    toy('stapel','Stapelturm',i=>{
      line(cx,0,cx,10);line(cx-12,10,cx+12,10)
      for(let j=0;j<4;j++){
        const p=clamp((i-4*j)/8),x=cx+16*(1-p)*(j%2?1:-1),y=(8-2*j)*p
        ring(x,y,10-j*2,1)
      }
    })
    toy('becher','Fangbecher',(_,t)=>{
      const x=cx+7*sin(t),u=cx+12*sin(t),y=round(3+2*cos(t*2))
      stamp(x-6,5,'##.........##/.##.......##/..#########/...##.#.##/.....###/....#####')
      if(y>=4)both(s=>line(x+s*8,5,x+s*10,3))
      ball(u,y)
      for(let j=0;j<12;j++){
        const p=j/12
        dot(x+(u-x)*p,8+(y-8)*p+3*arch(p))
      }
    })
    toy('bau','Bauklötze',i=>{
      for(let j=0;j<3;j++){
        const x=cx+10*(j-1),y=6-6*arch((i-6*j)/12)
        box(x-4,y,x+4,y+4)
        line(x-3,y+3,x+3,y+1)
      }
      if(i>=16){
        const y=4*clamp((i-16)/7)
        line(cx-14,y,cx,y-4);line(cx,y-4,cx+14,y);line(cx-14,y,cx+14,y)
      }
    })

    const tale=collection('Märchen','sage')
    function orb(x,y){
      stamp(x-3,y-3,'..###/.#.###/#.#####/#######/#######/.#####/..###')
    }
    function crown(x,y){
      stamp(x-4,y,'#...#...#/##.###.##/.#######')
    }
    tale('kugel','Goldene Kugel',(_,t)=>{
      const x=cx+12*cos(t),y=7-4*abs(sin(t))
      orb(x,y);glint(x+4,y-2,3*t)
      line(x-4,y+3,x-9,y+3);dot(x-11,y+3)
      both(s=>stamp(cx+s*17-2,7,'#...#/.#.#/.###/..#'))
    })
    tale('brunnen','Im tiefen Brunnen',i=>{
      const y=round(-3+19*(i/24)**2)
      sprite(cx-2,y,['.###','#.###','#####','#####','.###'].slice(0,max(0,5-y)))
      stamp(cx-11,4,'####...............####/#######################/..#...#....#....#...#/..###################/..#.#....#....#..#..#/..###################/..#...#....#....#...#')
      both(s=>{
        line(cx+9*s,0,cx+9*s,4)
        const p=clamp((i-13)/11)
        for(let j=0;j<3;j++)dot(cx+s*(3+j*2+10*p),5-(5-j)*arch(p))
      })
    })
    tale('frosch','Gekrönter Frosch',(i,t)=>{
      const y=round(1+cos(t))
      crown(cx-4,y)
      stamp(cx-12,y+3,'....###...###/...##.#####.##/...###########/..##..#####..##/.####.......####/#####.#####.####')
      orb(cx+9+round(2*sin(t)),7)
      if(i===9||i===10)line(cx-7,y+4,cx-1,y+4)
      glint(cx+13,4,2*t)
      both(s=>stamp(cx+s*17,8,'#.#/#.#/###'))
    })
    tale('prinz','Erlöster Prinz',(i,t)=>{
      const y=round(8*(1-clamp(i/9)))
      crown(cx,y)
      stamp(cx-5,y+3,'.#########/.##.###.##/..#######/...#...#/....###/.#########/###..#..###/###..#..###')
      both(s=>{
        for(let j=0;j<3;j++){
          const a=(i+j*8)%24
          spark(cx+s*(8+a/2),10-a*.5,a%8<3?2:1)
        }
      })
    },6)
    tale('bohne','Zauberbohne',i=>{
      const p=clamp(i/11)
      if(i<14)stamp(-6+(cx+4)*p,6-6*arch(p),'.####/##..##/#..##/.###')
      const d=max(0,i-12)*.7
      line(cx,9,cx,9-d)
      if(d>2)stamp(cx-5,8-d,'###.....###/.###...###/..#######')
      for(let j=0;j<w;j++)dot(j,9+sin(j*.8))
      glint(cx+8,4,i*.4)
    })
    tale('ranke','Ranke bis in die Wolken',(i,t)=>{
      for(let j=0;j<h;j++){
        const x=cx+round(3*sin(t+j*.6))
        line(x-1,j,x+1,j)
        if((j+24-i)%6===0){
          if((j+24-i)%12===0)stamp(x-7,j-2,'#####/.#####/...####')
          else stamp(x+1,j-2,'...####/.#####/#####')
        }
      }
      for(let j=0;j<2;j++)stamp(cx+12*(j?1:-1)-5,(floor(2*i/3)+8*j)%16-4,'...####/..######/.##########/############')
    })
    tale('riese','Wachender Riese',(i,t)=>{
      stamp(cx-13,0,'.......#############/.....#################/....####...........####/...###...............###/##.##.................##.##/#####.......###.......#####/.####......#####......####/....###.............###/......####.......####/........###########')
      both(s=>{
        const x=cx+6*s
        line(x-3*s,3+sin(t),x+3*s,2-sin(t))
        if(i>4&&i<21)stamp(x-2+round(sin(t)),4,'####/####')
        else line(x-1,5,x+2,5)
      })
      line(cx-3,8,cx+3,8);if(i>5&&i<17)for(let k=-2;k<=2;k++)dot(cx+k,8,0)
      for(let j=0;j<3;j++)glint(w-4-j,1+j*3,t*2+j)
    })
    tale('henne','Das goldene Ei',(i,t)=>{
      const y=round(1+cos(2*t))
      stamp(cx-16,y,'.........#.#/........#####/........##.##/##......#######/.###########/.###########/..#########/....#####')
      both(s=>line(cx-10+s*2,7,cx-10+s*2,10))
      const x=cx+3+round(7*clamp(i/14))
      stamp(x-3,3,'...#/..###/.#.###/#.#####/#######/#######/.#####')
      glint(x+4,3,t*2);glint(x+7,7,t*2+2)
      line(cx-1,10,cx+17,10)
    },6)
    tale('schuhe','Zertanzte Schuhe',(_,t)=>{
      both(s=>{
        const x=cx+s*(5+4*sin(t)),y=round(4+3*s*cos(t*2))
        stamp(x-5,y,'###/###....###/####.######/###########/#..#######')
        line(x-6,10,x+6,10)
        glint(cx+s*15,2,t*2+s)
      })
    })
    tale('teppich','Fliegender Teppich',(i,t)=>{
      const y=5+sin(t)
      for(let j=-13;j<=13;j++){
        const v=y+sin(j*.4-t*2)
        dot(cx+j,v);dot(cx+j,v+3)
        if(j%4===0)dot(cx+j,v+1)
        else if(j%2)dot(cx+j,v+2)
      }
      both(s=>{for(let j=0;j<3;j++)dot(cx+s*(14+j),y+1+sin(t*3+j))})
      for(let j=0;j<4;j++)glint((w*2+11*j-i*2)%w,1+j%2,t*2+j)
    })
    tale('lampe','Wunderlampe',(_,t)=>{
      stamp(cx-15,4,'...............###/##...........#######....###/.###.......#############...#/..#####################...#/...........###########.###/.............#######/............#########')
      for(let j=0;j<10;j++){
        const a=t*2-j*.6
        dot(cx-15+j,3-j*.3+sin(a));dot(cx-15+j,4-j*.3+sin(a))
      }
      glint(cx-2,2,2*t);glint(cx+13,3,2*t+2)
    })
    tale('zopf','Turmzopf',(_,t)=>{
      stamp(cx-6,0,'##..##..##..##/##############/..###....###/..###....###/..###....###/..##########/..##......##/..##......##/..##......##/..##......##/..##......##')
      for(let j=0;j<22;j++){
        const x=cx+j*.8,y=3+j*.3+sin(t-j*.45)
        dot(x,y);dot(x,y+1+j%2)
      }
      both(s=>glint(cx+s*15,1,t*2+s))
    })
    tale('knusper','Knusperhäuschen',(i,t)=>{
      stamp(cx-11,0,'..........###/........##.#.##/......##.#.#.#.##/....##.#.#.#.#.#.##/..###################/.##.#...#.....#...#.##/..#.#####.###.#####.#/..#.#...#.#.#.#...#.#/..#.#####.#.#.#####.#/..#.......#.#.......#/..#########.#########')
      both(s=>{
        const x=cx+s*(16+sin(t*2))
        stamp(x-2,4,'.###/#...#/#...#/.###/..#/..#/..#')
        dot(x+cos(t*3),5+sin(t*3))
        glint(x,1,2*t+s)
      })
    })
    tale('spindel','Zauberspindel',(_,t)=>{
      ring(cx-9,5,6,5)
      for(let j=0;j<6;j++){
        const a=t+j*PI/3
        line(cx-9,5,cx-9+6*cos(a),5+5*sin(a))
      }
      line(cx-3,4,cx+10,1+sin(t));line(cx-3,6,cx+10,8)
      stamp(cx+8,0,'..#/.###/#####/#####/#####/#####/#####/.###/..#/..#')
      for(let j=0;j<3;j++)dot(cx+10+sin(2*t+j),2+j*2,0)
    })
    tale('dornen','Dornenhecke',(_,t)=>{
      stamp(cx-6,1,'#.#.......#.#/###.......###/#.#.......#.#/#.#########.#/####.###.####/#.#.......#.#/#.#..###..#.#/#.#..#.#..#.#/#.#..#.#..#.#/######.######')
      both(s=>{
        for(let j=0;j<12+10*sin(t);j++){
          const x=cx+s*(20-j),y=8+2*sin(t*2+j*.5)
          dot(x,y);dot(x+s,y)
          if(j%4===1)line(x,y,x+s*2,y-3)
        }
      })
    })
    tale('schuh','Gläserner Pantoffel',(i,t)=>{
      stamp(cx-10,2,'###/#..##..........#####/#....##.......#.....#/#......#######.....#/#..##.............#/#.#..###.........#/#.#.....#########/#.#/###')
      for(let j=0;j<3;j++)glint(cx-7+j*8,2+3*(j%2),2*t+j*2)
      both(s=>spark(cx+s*15,2+(i+s*4+24)%8,2))
    })
    tale('kutsche','Kürbiskutsche',(_,t)=>{
      const x=cx+6*sin(t)
      stamp(x-9,0,'........###/....###########/..###.##..##.###/.###.###..###.###/####.###..###.####/.###.########.###/...############')
      both(s=>{
        reel(x+s*7,8,2,3*t)
        glint(cx+s*17,3,t*2+s)
      })
      line(x+8,5,x+14,4)
    })
    tale('ei','Drachenschlupf',(_,t)=>{
      const y=round(4*(.5+.5*cos(t)))
      stamp(cx-8,y,'#.....#/##...###/.####.####/.###########/..###...###/..#####')
      stamp(cx-10,5,'#...#...#...#...#...#/##.###.###.###.###.##/.###################/..#################/....#############/......#########')
      both(s=>{glint(cx+s*15,2,t*3+s);line(cx+s*11,8,cx+s*(14+y),7-y)})
    })
    tale('sterne','Sternentaler',i=>{
      stamp(cx-6,5,'....###/....###/..#######/##..###..##/...#####/..#######')
      for(let j=0;j<7;j++){
        const k=(i+j*7)%24,x=cx+round((j-3)*6*(1-k/38))
        if(k<15)spark(x,k*.42,2)
        else stamp(x-1,k*.42,'.#/#.#/.#')
      }
    })
    tale('spiegel','Zauberspiegel',(_,t)=>{
      ring(cx,5,9,5);ring(cx,5,11,5)
      const x=cx+round(3*sin(t))
      stamp(x-4,2,'.#######/##.....##/#..#.#..#/#.......#/.#..#..#/.#.....#/..#####')
      both(s=>{glint(cx+s*16,3+s,t*2+s);glint(cx+s*13,8,t*3+s)})
    })
    tale('feder','Goldfeder',(_,t)=>{
      const x=cx+7*cos(t),y=2*sin(2*t)
      line(x-10,10,x+9,2+y)
      for(let j=-5;j<=9;j++){
        const v=6-j*.45+y*.6,r=min(3,(10-j)*.5)
        line(x+j,v,x+j+2,v-r)
        if(j%3)line(x+j,v,x+j+3,v+r)
      }
      both(s=>glint(cx+s*16,4+2*s,2*t+s))
    })
    tale('pilze','Tanzpilze',(_,t)=>{
      for(let j=0;j<3;j++){
        const x=cx+13*(j-1)+2*sin(t*2+j),y=5-4*abs(sin(t+j))
        stamp(x-5,y,'....###/..##.####/.######.##/###.#######/....#.#/....###')
        both(s=>line(x+s,y+5,x+s*3,y+6))
        line(cx+13*(j-1)-3,bottom,cx+13*(j-1)+3,bottom)
      }
    })
    tale('blume','Kristallblume',(_,t)=>{
      line(cx,5,cx,bottom)
      for(let j=0;j<6;j++){
        const a=j*PI/3+t,x=cx+9*cos(a),y=4+4*sin(a)
        both(s=>{const u=cx+4*cos(a+s*.5),v=4+2*sin(a+s*.5)
          line(cx,4,u,v);line(u,v,x,y)
        })
      }
      both(s=>{line(cx,10,cx+6*s,8);glint(cx+15*s,5,2*t+s)})
    },6)
    tale('schluessel','Silberschlüssel',(_,t)=>{
      const x=cx-9+round(5*sin(t)),d=round(4*cos(t))
      ring(x,4,5,abs(d)+.5);line(x+5,4,x+17,4);line(x+5,5,x+17,5)
      line(x+16,4,x+16,4+d);line(x+13,4,x+13,4+d*.8)
      stamp(w-7,1,'..###/.#####/.#####/..###/...#/..###/..###/.#####')
      glint(x-4,1,t*2)
    })
    tale('mine','Zwergenmine',(_,t)=>{
      const x=cx-9,a=1+sin(t)
      stamp(x-6,0,'..#/..##/..###/.#####/#######/.#.#.#/.#####/..###/.#####/.##.##/###.###')
      const u=x+3+4*a,v=1+3*a
      line(x-2,9,u,v);line(u-3,v-1,u+3,v+1);dot(u+3,v+2)
      stamp(cx+2,5,'.......###/..##..##.###/.#########.##/##.#..#######/#######.##.###/###############')
      if(a>1.3)glint(cx+5,4,t*3)
    })
  }
})()
