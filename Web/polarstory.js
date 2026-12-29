// An emperor penguin from winter incubation to its first dive.
(() => {
  globalThis.polarStory=(w,h)=>drawFilm(w,h,({cx,loop,dot,line,sprite,spark})=>{
    const {round,max,min,sin,cos,PI}=Math
    const base=h-1
    const stamp=(x,y,p)=>sprite(x,y,p.split('/'))
    const both=draw=>{for(const s of [-1,1])draw(s)}
    const shot=(id,name,paint)=>loop('kaiser-'+id,name,6,28,paint,'Tiere')
    const limit=q=>max(0,min(1,q))

    // In the long winter night the egg rests on the male's feet.
    shot('winter','Warm auf Papas Füßen',(i,t)=>{
      const x=cx-3,y=base-10
      stamp(3,0,'.####/##/##/##...#/.####')
      for(let j=0;j<20;j++){
        const u=(j*31+2*i)%w,v=(j*7+Math.floor(i*.65))%h
        if(u<cx-11||u>cx+11)dot(u,v)
      }
      const bow=round(1.6*max(0,sin(t-.6)))
      stamp(x+bow,y+bow,'..#####/.####.##/###########/######/#####')
      stamp(x-3,y+3,'....#####/...##...##/..##.....##/.###/###/###/##')
      const tip=round(2*cos(t))
      line(x-1,y+5,x-6+tip,y+9);line(x,y+5,x-5+tip,y+9)
      line(x+6,y+5,x+9-tip,y+8)
      stamp(x-3,base-1,'.######...####/#######.########')
      stamp(x+2,base-4,'.###/#####/#####/.###')
      // Black outline between the brood pouch, egg and toes.
      for(let j=0;j<5;j++)dot(x+2+j,base-5,0)
      for(let j=0;j<6;j++)dot(x+1+j,base-1,+(j>=2&&j<=4))
      line(0,base,cx-7,base);line(cx+12,base,w-1,base)
      spark(w-8,3,1+Number(i%12<4))
    })

    // Cut in to the egg. Each new crack follows the previous one until
    // the two halves give way and the chick peeks out of the lower shell.
    shot('schale','Das Ei knackt',(i,t)=>{
      both(s=>{
        line(cx+12*s,0,cx+17*s,6)
        line(cx+13*s,0,cx+19*s,6)
        line(cx+17*s,6,cx+15*s,base)
        line(cx+s*3,base,cx+16*s,base)
        line(cx+s*5,base-1,cx+12*s,base-1)
      })
      const x=cx+round(sin(t*3)*limit((15-i)/6))
      const q=limit((i-8)/9)
      const y=round(base-9+5*(1-q))
      if(i>=9){
        stamp(x-4,y,'.#######/#########/#..###..#/##.###.##/.###.###/..#####/..#...#')
        if(i===21||i===22)both(s=>line(x+s,y+3,x+s*3,y+3))
        if(i>=18){
          both(s=>line(x+4*s,y+5,x+8*s,y+6+2*sin(3*t)))
          spark(cx+9,2,1+i%3)
        }
      }
      stamp(x-6,base-4,'##..###..####/#############/.###########/..#########')
      both(s=>{
        const u=x+round(s*10*q),v=base-9-round(3*sin(q*PI)-5*q)
        for(let j=0;j<6;j++){
          const r=[2,4,5,5,6,6][j],a=j%2
          if(i>=9&&j<3&&q>.5)continue
          line(u+a,v+j,u+r*s,v+j)
          if(j<min(6,i))dot(u+a,v+j,0)
        }
      })
    })

    function coast(edge,sea){
      line(0,base-2,edge,base-2)
      line(0,base-1,edge-2,base-1)
      line(edge-3,base-1,edge-5,base)
      for(let j=3;j<edge-3;j+=6)dot(j,base-1,0)
      for(let u=edge+2;u<w;u++)if(sin(.7*u+sea)>.05)dot(u,base)
    }
    function youngster(x,y,t){
      const rock=round(.8*cos(t))
      stamp(x-3+rock,y,'.####/###.###/#######/#####')
      stamp(x-3,y+3,'.#...#/##....#/##....#/.#####')
      both(s=>{
        line(x+s*2,y+3,x+s*4,y+5+sin(t+s))
        const v=x+2*s+s*cos(t)
        line(v,y+6,v+1,y+7-max(0,s*sin(t)))
      })
    }
    shot('marsch','Aufbruch ans Meer',(i,t)=>{
      const edge=round(cx+25-18*limit(i/26))
      coast(edge,2*t)
      const x=cx-9+13*limit(i/26)
      // The former hatchling has its swimming plumage. Smaller companions
      // waddle in the background as the spring sun rises over the sea.
      for(let j=0;j<2;j++){
        const u=x-11-8*j,y=base-7+sin(3*t+j)*.5
        stamp(u,y,'.###/##.##/####/#..#/####')
        dot(u+1+cos(3*t+j),y+5);dot(u+3,y+5)
      }
      const sun=w-6
      stamp(sun-2,3-round(i/10),'.###/#####/#####/.###')
      youngster(x,base-10,t*3)
    })
    shot('sprung','Der erste Sprung',(i,t)=>{
      // For the last shot the camera follows the bird through the surface.
      const q=limit((i-3)/10),dive=round(11*limit((i-13)/6))
      const pan=round(14*limit((i-13)/7))
      const x=round(cx+4+q*12)-pan
      if(i<14)coast(cx+7,t*2)
      else {
        const y=base-dive
        line(0,y-1,cx+4-pan,y-1)
        for(let j=0;j<w;j++)if(sin(j*.7+t)>.1)dot(j,y)
      }
      if(i<7)stamp(w-8+max(0,i-3),0,'.###/#####/#####/.###')
      if(i<5)youngster(x,base-10+sin(PI*i/4),t)
      else if(i<14){
        const y=round(base-7+6*q*q-2*sin(q*PI))
        if(q<.6)stamp(x-4,y-2,'.......###/.....###.###/..#######/.##....##/###...##/.#####/##')
        else stamp(x-5,y-3,'###/.####/.##.##/..##.##/...#####/....##.##/.....######')
        line(x,y,x-5,y-4+4*q)
      }
      if(i>=12&&i<19)for(let j=0;j<5;j++)both(s=>{
        const p=limit((i-12+j*.4)/7)
        dot(cx+16-pan+s*(2+p*(j+5)),base-dive-(4+j)*sin(p*PI))
      })
      if(i>=14){
        const y=base-dive+round(6+sin(t*3))
        const u=x+max(0,i-20)
        stamp(u-7,y-2,'..........###/##..#######.###/.####.....######/##.##########')
        line(u+2,y,u-3,y+3*cos(t*3))
        for(let j=0;j<5;j++){
          const k=(i+j*3)%14
          dot(u-7-k,y+2-k*.4+sin(t*2+j))
        }
        stamp(cx-7-pan,base-1,'##.#..##/.###.##')
        if(i>19)stamp(u+11,7+sin(2*t),'#.###/######/#.###')
      }
    })
  })
})()
