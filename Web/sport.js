// Short, looping sporting events. All trajectories use the badge frame clock.
(() => {
  const {round,abs,min,max,sin,cos,PI}=Math
  const sides=[-1,1]
  const arc=u=>u>0&&u<1?4*u*(1-u):0
  const mix=(a,b,u)=>a+(b-a)*u
  globalThis.drawSport=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const ground=h-1
    const event=(id,name,paint,speed=7)=>loop('sport-'+id,name,speed,24,paint,'Sport')
    const head=(x,y)=>sprite(x-1,y,['##','##'])
    function track(i,y=ground){
      for(let x=0;x<w;x++)if((x+round(w*i/24))%7<4)dot(x,y)
    }
    function ripples(i){
      for(let x=0;x<w;x++){
        const d=(x+round(i*w/24))%8
        if(d<5)dot(x,ground-(d===2?1:0))
      }
    }
    event('elfmeter','Elfmeter',i=>{
      const k=(i+6)%24,u=min(1,k/13)
      const x=round(mix(11,w-6,u)),y=ground-2-round(5*arc(u))
      const net=w-9+round(2*arc((k-13)/6))
      line(w-11,1,w-4,1);line(w-4,1,w-1,ground)
      for(let j=0;j<7;j++)for(let d=0;d<6;d++)if((j+d)%3===0)dot(net+d,2+j)
      head(5,0);line(4,2,6,5);line(2,5,5,2);line(5,2,9,3)
      line(6,5,4,ground-1);line(6,5,k<12?10:7,k<12?7:ground-1)
      // The keeper dives early. His hands miss the rising ball.
      const dive=arc((k-2)/16),gx=w-14-round(5*dive),gy=ground-6+round(3*dive)
      head(gx,gy)
      line(gx,gy+2,gx+3*dive,ground-2)
      for(const s of sides){
        line(gx,gy+2,gx-4*dive+s*(2-2*dive),gy+1+s*dive)
        line(gx+3*dive,ground-2,gx+5*dive+2*s,ground-1)
      }
      if(k<21)spark(x,y,2)
      if(k>14&&k<20)spark(w-14,4,k%3+1)
      if(k>19)spark(11,ground-2,2)
      line(0,ground,w-1,ground)
    })
    event('tennis','Ballwechsel',(i,t)=>{
      const x=round(cx-(cx-7)*cos(t)),y=7-round(5*abs(sin(t)))
      for(const s of sides){
        const a=s<0?3:w-4,dy=-round(2*s*cos(t))
        sprite(a-2,2+dy,['.###.','#.#.#','#####','#.#.#','.###.'])
        line(a,6+dy,a-2*s,ground)
      }
      line(cx,ground,cx,5);line(cx-1,6,cx+1,6)
      spark(x,y,2);dot(x-3*Math.sign(sin(t)),y+1)
      line(5,ground,w-6,ground)
    })
    event('huerden','Hürdenlauf',(i,t)=>{
      const x=15,k=(i+3)%24,u=k/12
      const lift=round(3*arc(u)),y=3-lift
      const stride=lift?4:round(3*cos(4*t))
      head(x+1,y);line(x,y+2,x-1,y+4)
      for(const s of sides){
        line(x,y+2,x+s*3,y+2+s)
        line(x-1,y+4,x-1+s*stride,y+5)
        dot(x+s*stride,y+6)
      }
      for(const b of [x+round((6-k)*w/24),x+round((6-k)*w/24)+w]){
        line(b,ground-3,b,ground)
        line(b-2,ground-3,b+1,ground-3)
        dot(b+1,ground)
      }
      track(i)
    })
    event('bowling','Strike!',i=>{
      const k=(i+5)%24,x=round(mix(-4,w+4,min(1,k/18)))
      // Three pins fan out on impact. The pinsetter lowers the next rack.
      for(let j=0;j<3;j++){
        const a=max(0,k-12-j),u=min(1,a/6)
        const z=w-12+j*4+round(8*(j-1)*u)
        const y=ground-4-round(5*arc(u)+u*8)
        const angle=(j-1.3)*u*2
        if(k<20){
          for(let d=-4;d<=3;d++){
            const r=d< -1||d===3?0:1
            for(let s=-r;s<=r;s++)dot(z+d*sin(angle)+s*cos(angle),y+d*cos(angle)-s*sin(angle))
          }
        }else{
          sprite(w-13+j*4,ground-8-2*(23-k),['.#.','.#.','.#.','###','###','###','###','.#.'])
        }
      }
      if(k>=19)line(w-15,2-Math.floor((k-19)/2),w-2,2-Math.floor((k-19)/2))
      sprite(x-3,ground-7,['..###..','.#####.','#######','#######','#######','.#####.','..###..'])
      dot(x+round(sin(k)),ground-4+round(cos(k)),0)
      dot(x+round(2*cos(k)),ground-4-round(2*sin(k)),0)
      line(0,ground,w-1,ground)
      for(let j=0;j<3;j++)dot(2+j*4,1)
    })
    event('kraul','Kraulen',(i,t)=>{
      const x=cx+round(3*sin(t)),y=6+round(.6*sin(2*t))
      sprite(x-10,y-2,['............###.','...........#####','...##########.##','###############.'])
      for(const s of sides){
        const elbow=x+round(5*s*cos(t)),v=y-1-round(4*max(0,s*sin(t)))
        line(x,y,elbow,v);line(elbow,v,elbow+3,v+1)
        line(x-8,y+1,x-14,y+round(s*cos(3*t)))
      }
      ripples(i)
      for(let j=0;j<5;j++)dot(x-13-(i+j)%6,6-(i+j*3)%4)
    })
    event('heben','Gewichtheben',(i,t)=>{
      const y=round(2-2*cos(t))
      head(cx,3);line(cx,5,cx,8)
      for(const s of sides){
        line(cx,6,cx+4*s,y+1);line(cx,8,cx+3*s,ground)
        for(let j=0;j<4;j++){
          const r=j<2?2:1,x=cx+s*(10+j)
          line(x,y+2-r,x,y+2+r)
        }
        spark(cx+17*s,cy+round(2*sin(t)),i<5||i>20?2:1)
      }
      line(cx-15,y+2,cx+15,y+2)
    },6)
    event('kajak','Kajaksprint',(i,t)=>{
      const x=cx+round(2*cos(t)),y=7+round(.6*sin(t))
      sprite(x-13,y,['##.......................##','.#########################.','...####################...'])
      const a=round(2*sin(t))
      head(x+a,y-6);line(x+a,y-4,x,y)
      const u=round(8*cos(t)),v=round(4*sin(t))
      line(x-u,y-3-v,x+u,y-3+v)
      for(const s of sides)line(x+u*s,y-2+v*s,x+round(.7*u*s),y-2+round(.7*v*s))
      ripples(i)
    })
    event('volley','Beachvolleyball',(i,t)=>{
      const x=cx-round((cx-9)*cos(t)),y=4-round(3*abs(sin(t)))
      spark(x,y,2)
      for(const s of sides){
        const a=cx+s*(cx-6),b=round(max(0,-2*s*cos(t)))
        head(a,5-b);line(a,7-b,a,8-b)
        for(const z of sides){
          line(a,7-b,a+2*z,4-b)
          line(a,8-b,a+2*z,ground-b)
        }
      }
      line(cx,4,cx,ground)
      for(let j=0;j<3;j++)line(cx-1,4+j*2,cx+1,4+j*2)
      line(1,ground,w-2,ground)
    })
    event('ski','Skisprung',(i,t)=>{
      const k=(i+6)%24,x=cx-3+round(5*sin(t)),y=4-round(4*arc(k/17))
      head(x+4,y);line(x+3,y+2,x-2,y+3)
      line(x+3,y+2,x-4,y+1)
      line(x-2,y+3,x,y+5)
      const d=round(2*sin(t))
      line(x-9,y+5+d,x+9,y+5-d)
      dot(x+10,y+4-d);dot(x-10,y+5+d)
      for(let j=0;j<6;j++)dot((j*11+w-round(w*i/24))%w,j%3)
      track(i)
    })
    event('boxen','Boxtraining',(i,t)=>{
      const k=i%12,d=round(3*arc(k/6)),bag=cx+5+round(4*max(0,sin(t*2-1.6)))
      line(cx+6,0,bag,2)
      sprite(bag-3,2,['.#####.','#######','##.####','##.####','#######','#######','#######','.#####.'])
      const x=cx-8+round(1.4*sin(t))
      head(x,1);line(x,3,x-1,7)
      line(x-1,7,x-4,ground);line(x-1,7,x+2,ground)
      line(x,4,x+5+d,4);sprite(x+4+d,3,['.##','###','.##'])
      line(x,4,x+2,6);dot(x+3,5)
      if(k>2&&k<8)spark(bag+6,3,k===4?2:1)
      line(3,ground,x+5,ground)
    })
    event('golf','Hole-in-one',(i,t)=>{
      const k=(i+10)%24,u=min(1,max(0,(k-5)/14)),x=w-8
      line(x,1,x,ground-1)
      for(let j=1;j<=6;j++){
        const y=1+round(.6*sin(t*3-j*.7))
        line(x+j,y,x+j,y+round((6-j)*.55))
      }
      line(1,ground,x-2,ground);line(x+2,ground,w-1,ground)
      const a=k<5?2.9-k*.34:k<9?1.2-.5*(k-5):-.8-2.58*max(0,(k-11)/13)
      const lean=round(cos(a))
      head(6+lean,1);line(6+lean,3,6,6)
      for(const s of sides)line(6,6,6+2*s,ground)
      const hand=7+lean,bx=hand+5*cos(a),by=4+5*sin(a)
      line(6+lean,3,hand,4)
      line(hand,4,bx,by);line(bx,by,bx+1,by)
      if(k<20){
        const ball=p=>[mix(10,x,p),ground-1-8*arc(p)]
        dot(...ball(u));if(u>0&&u<1)dot(...ball(max(0,u-.04)))
        if(u>.12&&u<1)dot(...ball(u-.11))
      }else for(const s of sides)spark(x+4*s,5,1+(k+s)%3)
    },6)
    event('trampolin','Trampolin',(i,t)=>{
      const u=i/24,y=round(6-3*arc(u)),d=round(2*max(0,cos(t)))
      const a=t+PI/2
      const p=(j,k)=>[cx+j*cos(a)-k*sin(a),y+j*sin(a)+k*cos(a)]
      head(...p(-2,0));line(...p(-1,0),...p(1,0))
      for(const s of sides){
        line(...p(1,0),...p(3,s))
        line(...p(0,0),...p(-1,s*3))
        line(cx,8+d,cx+s*14,8)
        line(cx+s*13,8,cx+s*13,ground)
      }
    })
    event('football','Field Goal',i=>{
      const k=(i+6)%24,u=min(1,k/17),x=w-9
      for(const s of sides)line(x+s*5,0,x+s*5,6)
      line(x-5,6,x+5,6);line(x,6,x,ground)
      const a=mix(10,w-2,u),y=8-3.6*arc(u)-5*u
      const kick=arc((k+4)%24/12)
      head(4,1);line(4,3,5,6)
      line(4,3,1,5);line(4,3,7,4)
      line(5,6,3,ground)
      line(5,6,6+4*kick,ground-5*kick)
      if(k>2&&k<17)for(let j=1;j<4;j++)dot(a-j*2,y+sin(j+k))
      if(k<19)for(let j=-2;j<=2;j++){
        const v=round(j*cos(k*.55)),z=round(j*sin(k*.55))
        dot(a+v,y+z)
        if(abs(j)<2){dot(a+v,y+z+1);dot(a+v,y+z-1)}
      }
      if(k>15)spark(x,3,k%3+1)
      for(let j=2;j<x-5;j+=5)line(j,ground,j+2,ground)
    })
    event('ringe','Turnringe',(i,t)=>{
      const x=cx+round(4*sin(t)),a=round(3*cos(t))
      for(const s of sides){
        line(cx+7*s,0,x+6*s,3)
        sprite(x+6*s-1,3,['.#.','#.#','.#.'])
        line(x,4,x+5*s,4)
        line(x,7,x+a+s*2,ground)
      }
      head(x,2);line(x,4,x,7)
      line(cx-11,0,cx+11,0)
    })
    event('fechten','Fechtduell',(i,t)=>{
      for(const s of sides){
        const x=cx+s*(12+round(2*cos(t+s)))
        sprite(x-1,1,['###','#.#','###'])
        line(x,4,x+s,7);line(x,4,x+s*4,2)
        line(x,5,x-s*4,5)
        line(x-s*4,4,x-s*4,6)
        line(x-s*4,5,cx-s*3,4+round(2*sin(t+s)))
        line(x+s,7,x+s*5,ground)
        line(x+s,7,x-s*3,ground)
      }
      if(i%12<4)spark(cx,4,2)
      line(2,ground,w-3,ground)
    })
    event('curling','Curling',i=>{
      const k=(i+6)%24,u=min(1,k/15)
      const x=round(mix(5,w-19,1-(1-u)**1.5))
      for(const [a,d] of [[x,0],[w-11+max(0,k-15)*1.8,1]]){
        sprite(a-4,4,['...###...','....#....','.#######.','#########','#..##..##','.#######.'])
        if(d)dot(a,7,0)
      }
      const stick=x-4+round(2*cos(i*PI/3))
      line(stick-5,0,stick,4);line(stick-2,4,stick+1,4)
      line(0,ground,w-1,ground)
    },6)
  }
})()
