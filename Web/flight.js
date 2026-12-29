// Civil aviation. Positions use display pixels, with phase in radians.
(() => {
  globalThis.drawFlight=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {round,floor,abs,max,min,sin,cos,PI}=Math
    const tau=2*PI
    const flight=(id,name,draw,speed=7)=>loop('flug-'+id,name,speed,24,draw,'Fliegerei')
    const stamp=(x,y,p)=>sprite(x,y,p.split('/'))
    const both=draw=>{for(const s of [-1,1])draw(s)}
    function breeze(i,top=0,base=h-1){
      for(let j=0;j<7;j++){
        const x=round(w*((24-i+j*7)%24)/24)
        for(let d=0;d<2+j%3;d++)dot((x+d)%w,j%2?top:base)
      }
    }
    function rotor(x,y,a,r,ratio=1){
      const u=r*cos(a),v=r*ratio*sin(a)
      line(x-u,y-v,x+u,y+v)
    }
    flight('doppeldecker','Doppeldecker',(i,t)=>{
      const x=cx-13+round(2*cos(t)),b=4+round(.5+.5*sin(t))
      // Linked struts, pilot, cowling, undercarriage and a spinning propeller.
      line(x+7,b-3,x+23,b-3)
      for(const j of [9,20])line(x+j,b-3,x+j+1,b+2)
      stamp(x,b-2,'##...........##/###...........#/########################/.######################/........##############')
      line(x+8,b+2,x+23,b+2)
      for(const j of [13,19])line(x+16,b+2,x+j,b+4)
      stamp(x+12,b+4,'##....##')
      const r=round(1+2*abs(sin(t*4)))
      line(x+24,b-r,x+24,b+r)
      for(let j=0;j<7;j++)dot(x-2-j,b+sin(j*.8-2*t))
      breeze(i)
    })
    flight('looping','Rauchlooping',(i,t)=>{
      const path=a=>[cx+15*sin(a),cy+4*cos(a)]
      // A thinning ribbon of smoke follows the rolling aircraft.
      for(let j=1;j<=37;j++){
        const a=t-j*tau/48
        if(j>24&&j%3===0)continue
        const [u,v]=path(a),[x,y]=path(a-tau/48)
        if(j<24)line(x,y,u,v)
        else dot(u,v)
      }
      const [x,y]=path(t)
      const u=cos(t),v=-sin(t)
      line(x-3*u,y-2*v,x+4*u,y+2*v)
      line(x-3*v,y+2*u,x+3*v,y-2*u)
      dot(x+u,y+v);dot(x+u+v,y+v-u)
      both(s=>spark(cx+19*s,cy+3*s,1+round(.5+.5*cos(t*2+s))))
    },6)
    flight('zeppelin','Zeppelin',(i,t)=>{
      const x=cx-15+round(2*sin(t)),y=round(.5+.5*cos(t*2))
      stamp(x,y,'...##......############/...###..##################/....####....###############/....##....###################/##############################/....#########################/...#####.##################/..###.....##############/.............##.#.#.##/..............#######')
      for(let j=0;j<5;j++)dot(x+10+3*j,y+5,0)
      const p=round(i*28/24)
      dot(x+6+p%20,y+4,0)
      rotor(x+11,y+8,t*3,1)
      for(let j=0;j<4;j++)dot((i*2+j*9)%w,h-1)
      const by=cy+round(sin(t))
      both(s=>line(w-4,by,w-4+s*2,by-cos(t*3)))
    },6)
    flight('piste','Nachtlandung',(i,t)=>{
      // Runway lights accelerate as they approach the cockpit.
      const x=cx+round(2*sin(t)),horizon=3
      for(let j=0;j<6;j++){
        const p=((i+4*j)%24/24)**2
        const y=horizon+p*(h-horizon)
        both(s=>{
          const u=cx+s*(3+p*17)
          dot(u,y);if(p>.5)dot(u+s,y)
        })
        dot(cx,y)
      }
      both(s=>{
        line(cx+4*s,horizon,cx+15*s,h-1)
        for(let j=0;j<4;j++)dot(cx+s*(10+j*3),2-j%2)
      })
      const y=2+round(1.5*(1-cos(t)))
      line(x,y-2,x,y+1)
      line(x-6,y-sin(2*t),x+6,y+sin(2*t))
      dot(x-1,y+1);dot(x+1,y+1)
    })
    flight('heli','Schwebeflug',(i,t)=>{
      // Head-on rather than profile. The downwash lifts dust on both sides.
      const x=cx+round(4*sin(t)),y=round(.5+.5*sin(2*t))
      const r=round(13+4*cos(4*t))
      line(x-r,y+1,x+r,y+1)
      both(s=>dot(x+s*r,y+1+s*sin(4*t)))
      stamp(x-6,y+1,'......#/.....###/...#######/..##..#..##/..#...#...#/..#########/...#######/..#.......#/###.......###')
      both(s=>{
        for(let k=0;k<5;k++){
          const p=(i+5*k)%24/24
          dot(x+s*(6+14*p),h-1-3*sin(p*PI))
        }
      })
    })
    flight('schirm','Gleitschirm',(i,t)=>{
      const x=cx+round(8*cos(t)),y=round(.5+.5*sin(t))
      for(let j=-10;j<=10;j++){
        const v=round(2.4*(j/10)**2)
        dot(x+j,y+v);dot(x+j,y+v+1)
        if(j%3===0)dot(x+j,y+v+2)
      }
      const u=x+round(3*sin(t))
      both(s=>line(x+s*9,y+3,u+s,y+7))
      stamp(u-1,y+6,'.##/###/.####/....#')
      for(const k of [3,w-7]){
        line(k-4,h-1,k,h-5);line(k,h-5,k+5,h-1)
      }
    },6)
    flight('drachen','Drachenflieger',(i,t)=>{
      const a=sin(t),x=cx+round(3*cos(t))
      both(s=>{
        for(let k=0;k<18;k++){
          const y=1+k*(.16+.135*a*s)
          line(x+s*k,y,x+s*k,y+(17-k)*.14)
        }
        line(x,3,x+s*4,7+a*s)
      })
      line(x-4,7-a,x+4,7+a)
      stamp(x-2,5,'..##/..##/.###/####/##')
      breeze(i,h-2,h-1)
    })
    flight('wasser','Wasserflugzeug',(i,t)=>{
      const x=cx-12+round(2*cos(t)),b=6-round(2*max(0,sin(t)))
      stamp(x,b-4,'.........############/##.........#..##/###........###.##/.#####################/...##################')
      both(s=>line(x+13+s*3,b,x+14+s*6,b+2))
      line(x+5,b+2,x+21,b+2);dot(x+22,b+1)
      const d=round(1+cos(4*t))
      line(x+22,b-1-d,x+22,b-1+d)
      for(let u=0;u<w;u++)if(sin(.7*u+2*t)>.25)dot(u,h-1)
      for(let j=0;j<7;j++){
        const q=((i+j*3)%24)/24
        dot(x+4-q*12,h-2-(b-3)*sin(PI*q))
      }
    })
    flight('ballon','Ballonglühen',(i,t)=>{
      // A festival at dusk. Burner light travels up the silk in each envelope.
      for(let j=-1;j<=1;j++){
        const a=t+j*2*PI/3,x=cx+j*14+round(sin(a)),y=round(1+cos(a))
        stamp(x-4,y,'..#####/.#.....#/#.......#/#.......#/.#.....#/..#...#/...#.#/...###')
        const burn=round(2.5+2.5*sin(a))
        for(let k=0;k<burn;k++){
          const r=min(2,k+1,5-k)
          for(let d=-r;d<=r;d+=2)dot(x+d,y+5-k)
        }
        if(burn>2)dot(x,y+6)
      }
      for(let j=0;j<9;j++)dot((i*2+5*j)%w,h-1)
    },6)
    flight('tower','Towerfreigabe',(i,t)=>{
      stamp(3,h-10,'....#/.#########/#..#..#..#/.########/....##/....##/....##/....##/...####/..######')
      line(11,h-1,w-1,h-1)
      const x=round(i*(w+12)/24)-10,y=h-4-round(5*(i/24)**2)
      stamp(x,y-2,'#...##/##...##/###########/....##')
      if(i<11)for(const d of [1,6])dot(x+d,y+2)
      if(i>=11)for(let k=0;k<4;k++)dot(x-2-k*2,y+round(k/2))
      spark(7,1,1+round(.5+.5*sin(t*2)))
    })
    flight('wind','Windsack',(i,t)=>{
      const x=9,b=3,tilt=2+2*cos(t)
      line(x,0,x,h-1);line(x-4,h-1,x+4,h-1)
      line(x,b,x+4,0);line(x,b,x+4,6)
      const len=round(17+6*sin(t))
      for(let j=0;j<=len;j++){
        const p=j/len,a=b+p*(tilt+1.4*sin(2*t-j*.4)),r=3-2*p
        if(floor(p*7)%2===0)line(x+4+j,a-r,x+4+j,a+r)
        else {dot(x+4+j,a-r);dot(x+4+j,a+r)}
      }
      for(let k=0;k<4;k++){
        const u=(i/24+k*.25)*w%w
        line(u,h-2-(k%2),u+3,h-2-(k%2))
      }
    })
    flight('propeller','Propeller',(i,t)=>{
      // Linked radial pistons around a three-bladed spinner.
      both(s=>{
        line(cx+s*6,cy,cx+s*20,cy-1)
        line(cx+s*6,cy+1,cx+s*19,cy)
      })
      for(let j=0;j<3;j++){
        const a=t*2/3+j*tau/3
        for(let k=2;k<12;k++){
          const u=cx+k*cos(a),v=cy+.43*k*sin(a)
          dot(u,v);dot(u-sin(a),v+cos(a))
          if(k<8)dot(u+sin(a),v-cos(a))
        }
      }
      stamp(cx-3,cy-2,'.#####/#######/###.###/#######/.#####')
      both(s=>spark(cx+19*s,cy+3*s,round(1+cos(t+2*s))))
    },6)
    flight('schlepp','Bannerflug',(i,t)=>{
      const x=w-14+round(sin(t)),y=cy+round(2*sin(2*t))
      stamp(x,y-2,'#....##/##....##/############/....###/....#')
      line(x,y,x-5,cy)
      for(let j=0;j<23;j++){
        const u=x-6-j,v=cy+round(sin(t*2-j*.45))
        dot(u,v-3);dot(u,v+3)
        if(j===0||j===22)line(u,v-3,u,v+3)
        if(j>5&&j<17){
          const k=abs(j-11)
          if(k<4)line(u,v-1,u,v+2-k)
          if(k===1||k===2)dot(u,v-2)
        }
      }
      breeze(i)
    })
    flight('drohne','Kameradrohne',(i,t)=>{
      const x=cx+round(7*sin(t)),b=2+round(cos(2*t))
      both(s=>{
        const u=x+s*10
        rotor(u,b,t*4+s,4,.18)
        line(u,b,u,b+2);line(u,b+2,x,b+3)
        line(x+s*4,b+3,x+s*5,b+7)
      })
      stamp(x-4,b+2,'.#######/#########/...###/..#####/..##.##/..#####')
      if(i%12<3)spark(x+1,b+7,2)
      for(let j=0;j<4;j++)dot((i+12*j)%w,h-1)
    })
    flight('rolle','Fassrolle',(i,t)=>{
      const x=cx+round(2*sin(t)),b=cy+round(sin(2*t))
      for(let k=-15;k<=15;k++){
        const u=x+k*cos(t),v=b+.25*k*sin(t)
        line(u,v,u,v+.7*cos(t))
        if(abs(k)===14)dot(u,v-sin(t))
      }
      rotor(x,b-2*cos(t),t,5,.3)
      line(x,b,x+2*sin(t),b-3*cos(t))
      stamp(x-2,b-1,'.###/##.##/.###')
      for(let k=0;k<9;k++)both(s=>dot(cx+s*(12+k),cy+s*4*sin(t-k*.24)))
    },6)
    flight('einweiser','Einweiser',(i,t)=>{
      stamp(cx-4,1,'...###/...###/....#/..#####/..#.#.#/...###/...###/..##.##/..##.##/.###.###')
      both(s=>{
        const a=.8+.75*cos(2*t+s*.4)
        const x=cx+s*(5+3*cos(a)),y=5-3*sin(a)
        line(cx+2*s,4,x,y);line(x,y,x+s*4*cos(a),y-3*sin(a))
        dot(x+s*4*cos(a),y-3*sin(a)+1)
        for(let j=0;j<3;j++){
          const p=(i+j*8)%24/24
          dot(cx+s*(12+8*p),3+7*p)
        }
      })
    })
  }
})()
