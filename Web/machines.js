// Miniature worksite machines with moving joints, belts, winches and loads.
(() => {
  const {round,floor,abs,max,sin,cos,PI}=Math
  const sides=[-1,1]
  const tau=PI*2
  globalThis.drawMachines=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const ground=h-1
    const machine=(id,name,paint,speed=6)=>loop('bau-'+id,name,speed,24,paint,'Baustelle')
    function arm(x,y,a,b){
      line(x,y,a,b);line(x,y+1,a,b+1)
    }
    function circle(x,y,r){
      for(let j=0;j<r*8;j++){
        const a=tau*j/(r*8)
        dot(x+r*cos(a),y+r*sin(a))
      }
    }
    function wheel(x,y,t){
      circle(x,y,2)
      line(x-cos(t),y-sin(t),x+cos(t),y+sin(t))
    }
    function track(x,n,i){
      for(let j=0;j<n;j++){
        if(j>0&&j<n-1){
          dot(x+j,ground-2)
          if((j+i)%4)dot(x+j,ground)
        }
        if((j-i)%3||j===0||j===n-1)dot(x+j,ground-1)
      }
    }
    function dirt(i,y){
      for(let x=0;x<w;x++){
        const d=(x+round(w*i/24))%w
        if(d%7<3)dot(x,y)
      }
    }
    machine('bagger','Kettenbagger',(i,t)=>{
      const x=cx-16,y=ground-7
      sprite(x,y,['......######..','......#....#..','......#....##.','##########..##','##############','#############.'])
      track(x-1,17,0)
      const elbow=cx+4+round(2*cos(t)),a=w-8+round(3*sin(t)),b=4+round(3*cos(t))
      arm(x+13,y+2,elbow,0);arm(elbow,0,a,b)
      line(x+13,y+4,elbow+1,2)
      sprite(a-5,b,['....##','...###','######','.####.'])
      for(let j=0;j<8;j++){
        const d=(i+j)%12
        if(i>11&&d<5)dot(a-5+j%3,b+3+d)
      }
      line(0,ground,x-3,ground);line(w-12,ground,w-1,ground)
    })
    machine('kran','Turmdrehkran',(i,t)=>{
      const x=10,u=cx+5+round((cx-13)*sin(t)),y=5+round(2*cos(t*2))
      line(2,0,w-4,0);line(2,2,w-4,2)
      for(let j=2;j<w-4;j+=3)dot(j+1,1)
      line(x-2,2,x-2,ground);line(x+2,2,x+2,ground)
      for(let j=0;j<3;j++)line(x-2,3+j*3,x+2,5+j*3)
      sprite(2,3,['#####','#####']);line(x-5,ground,x+5,ground)
      line(u-1,2,u-1,y);line(u+1,2,u+1,y)
      sprite(u-4,y,['#########','#..#.#..#','#########'])
      for(let j=0;j<4;j++)line(w-14+3*j,ground,w-13+3*j,ground)
    })
    machine('kipper','Muldenkipper',(i,t)=>{
      const x=cx-12,y=ground-5,d=round(2.5+2.5*cos(t))
      sprite(x+14,y-2,['######..','##...##.','##....##','########','########'])
      line(x,y+2,x+22,y+2)
      for(let j=0;j<=13;j++){
        const k=y+1-round(j*d/13)
        line(x+j,k,x+j,k-(j%4===0||j===13?3:2))
      }
      for(const u of [2,8,19])wheel(x+u,ground-2,t*2)
      if(d>2)for(let j=0;j<7;j++){
        const k=(i+j*3)%8
        dot(x-2-k,y-1+round(k*.75)+j%2)
      }
      line(0,ground,x-2,ground)
    })
    machine('raupe','Planierraupe',(i,t)=>{
      const x=cx-13+round(3*sin(t)),y=ground-9
      sprite(x,y,['..#########....','...#..#..#..#..','...#..#..#..#..','.###..#..######','###############','###############','.#############.'])
      track(x-1,18,i)
      arm(x+12,y+5,x+20,y+8)
      sprite(x+18,y+4,['.##.','##..','##..','##..','.##.','..##'])
      for(let j=0;j<6;j++){
        const u=x+22+j
        line(u,ground,u,ground-max(0,4-j))
        dot(u,ground-(i+j)%5)
      }
      dirt(i,ground)
    },7)
    machine('mischer','Betonmischer',(i,t)=>{
      const x=cx-13+round(2*sin(t)),y=ground-9
      sprite(x,y,['...########...............','..###########.............','###############..######...','..##############.#...###..','...#############.#....###.','.....##########..#########','##########################'])
      for(let j=0;j<5;j++){
        const a=3+(i+j*4)%12
        for(let d=0;d<5;d++)if(a+d<15)dot(x+a+d,y+d,0)
      }
      for(const u of [3,10,21])wheel(x+u,ground-2,t*3)
      dirt(i,ground)
    },7)
    machine('foerderband','Förderband',(i,t)=>{
      const x=cx-15
      line(0,ground,w-1,ground)
      for(let j=0;j<30;j++){
        const y=8-round(j/5)
        dot(x+j,y)
        if((j+i)%4)dot(x+j,y+1)
        if(j%9===1)line(x+j,y+1,x+j,ground)
      }
      for(let j=0;j<4;j++){
        const a=(i*1.5+j*9)%36
        if(a<30)sprite(x+a-1,6-round(a/5),['.##.','####'])
        else sprite(x+30,1+(a-30)*1.5,['##','##'])
      }
      sprite(w-9,ground-3,['##.....##','.#######.','..#####..'])
    })
    machine('hammer','Presslufthammer',(i,t)=>{
      const x=cx-1,y=round(.5+.5*cos(t*6))
      sprite(x-5,y,['###########','....###....','...#####...','...##.##...','...#####...','....###....','.....#.....','.....#.....','.....#.....'])
      for(const s of sides)for(let j=0;j<5;j++){
        const d=(i+3*j)%8
        dot(x+s*(2+d+j),ground-round(.3*d*(8-d)))
      }
      line(0,ground,x-1,ground);line(x+2,ground,w-1,ground)
    })
    machine('walze','Straßenwalze',(i,t)=>{
      const x=cx-12+round(2*sin(t))
      sprite(x,0,['...########.......','....#....#........','....#.##.#........','....#.##.#........','#####..#.#########','#############....#','#############....#'])
      wheel(x+4,ground-2,t*2)
      const a=x+18
      circle(a,ground-3,3)
      for(let j=0;j<3;j++)line(a,ground-3,a+2*cos(t+j*tau/3),ground-3+2*sin(t+j*tau/3))
      for(let j=0;j<w;j++)dot(j,j<x+22?ground:ground-(j+i)%2)
    })
    machine('stapler','Gabelstapler',(i,t)=>{
      const x=cx-12+round(3*sin(t)),y=ground-9,d=round(2+2*cos(t))
      sprite(x,y,['...########..#..','....#....#...#..','....#.##.#...#..','....#.##.#...#..','#####..###...#..','###########..#..','##############..','.............#..'])
      line(x+13,y+7-d,x+26,y+7-d)
      sprite(x+15,y+3-d,['###########','#..#...#..#','#..#...#..#','###########'])
      wheel(x+3,ground-2,t);wheel(x+11,ground-2,t)
      line(0,ground,w-1,ground)
    })
    machine('mauer','Stein auf Stein',i=>{
      const n=(i+8)%24
      for(let j=0;j<12;j++){
        const x=cx-11+j%4*6-(floor(j/4)%2)*3
        const y=ground-2-floor(j/4)*3
        const k=n-j
        if(k>=0)sprite(x,y-max(0,2-k*2)+max(0,n-15),['#####','#####'])
      }
      for(const s of sides){
        const x=cx+18*s
        line(x,2,x,ground)
        line(x-2,2,x+2,2)
        line(x-2,6,x+2,6)
      }
      line(0,ground,w-1,ground)
    })
    machine('tunnel','Tunnelbohrer',(i,t)=>{
      circle(cx,cy,5);circle(cx,cy,2)
      for(let j=0;j<7;j++){
        const a=t+j*tau/7
        line(cx+2*cos(a),cy+2*sin(a),cx+5*cos(a+.35),cy+5*sin(a+.35))
      }
      for(const s of sides){
        line(cx+s*6,1,cx+s*17,1);line(cx+s*6,9,cx+s*17,9)
        for(let j=0;j<4;j++){
          const x=cx+s*(8+(i+j*3)%12)
          line(x,4,x+s*2,6)
        }
      }
    })
    machine('ramme','Pfahlramme',(i,t)=>{
      const x=cx+3,k=i%12
      // Slow winch lift, then a short free fall and an impact plume.
      const y=1+round(k<8?4*(1-k/8):4*((k-8)/4)**2)
      sprite(x-16,3,['..######','..#....##','###.....#','#############','#############'])
      track(x-17,16,0)
      for(const s of sides)line(x+3*s,0,x+3*s,ground)
      line(x-9,4,x-3,0);line(x-3,0,x+3,0)
      line(x,0,x,y);sprite(x-2,y,['#####','#.###','#####'])
      line(x,ground-3,x,ground)
      for(let j=0;j<5;j++){
        const d=(k+j%3)/12
        if(d<1)dot(x+4+(6+j)*d,ground-1-(2+j)*sin(PI*d))
      }
      if(k<4)for(const s of sides)line(x+s*4,7,x+s*(6+k),5+k)
      for(let j=0;j<4;j++){
        const d=(i+6*j)%24/24
        dot(x-10-10*d,3-3*d+sin(7*d))
      }
      line(x-5,ground,w-2,ground)
    })
    machine('abriss','Abrissbirne',(i,t)=>{
      const x=cx+round(12*cos(t)),y=ground-2-round(4*abs(cos(t)))
      line(cx-4,0,cx+4,0);line(cx,0,x,y)
      sprite(x-2,y-2,['.###.','#####','#.###','#####','.###.'])
      for(const s of sides)for(let j=0;j<4;j++){
        const u=cx+s*17
        sprite(u-2,ground-2-2*j,['#####','#.###'])
        dot(u-3*s,ground-((j+i)%5))
      }
      line(2,ground,w-3,ground)
    })
    machine('lader','Radlader',(i,t)=>{
      const x=cx-14,d=round(2+2*cos(t))
      sprite(x,1,['.....#######..','.....#....##..','.....#.....#..','######.....##.','##############','##############'])
      arm(x+11,5,x+21,7-d);line(x+13,7,x+21,8-d)
      sprite(x+20,5-d,['##......','##.....#','###...##','.######.','..#####.'])
      wheel(x+3,ground-2,t);wheel(x+14,ground-2,t)
      dirt(i,ground)
    })
    machine('saege','Kreissäge',(i,t)=>{
      const x=cx+round(6*sin(t))
      circle(x,5,4);spark(x,5,2)
      for(let j=0;j<10;j++){
        const a=t+j*tau/10
        line(x+3*cos(a),5+3*sin(a),x+5*cos(a+.17),5+5*sin(a+.17))
      }
      line(1,8,w-2,8);line(1,ground,w-2,ground)
      for(let j=0;j<6;j++){
        const k=(i+j*3)%8
        dot(x+4+k,8-round((j%3+.4)*k*.5))
      }
    },7)
    machine('schweissen','Schweißfunken',(i,t)=>{
      const x=cx+round(6*cos(t))
      arm(x-12,0,x-6,5);arm(x-6,5,x-3,5)
      line(x-3,6,x,8);spark(x,8,2)
      for(let j=0;j<13;j++){
        const k=(i+5*j)%12
        const p=u=>[x+u*(j-4)*.24,8-u*(.8+.35*(j%4))+.115*u*u]
        line(...p(k),...p(k+1))
      }
      line(0,9,w-1,9);line(0,ground,w-1,ground)
    },7)
  }
})()
