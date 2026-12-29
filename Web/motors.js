// Home-built silhouettes, from paddock details to a full circuit.
(() => {
  const {round,floor,abs,max,min,sin,cos,PI}=Math
  const sides=[-1,1]
  const tau=PI*2
  globalThis.drawMotors=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const ground=h-1
    const race=(id,name,paint,speed=7)=>loop('motor-'+id,name,speed,24,paint,'Motorsport')
    function road(i){
      for(let x=0;x<w;x++){
        const d=(x+round(i*w/12))%w
        if(d%8<5)dot(x,ground)
        if(d%17===2)dot(x,0)
      }
    }
    function wheel(x,y,r,t){
      for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++)if(u*u+v*v<r*r)dot(x+u,y+v,0)
      for(let j=0;j<r*9;j++){
        const a=tau*j/(r*9)
        dot(x+r*cos(a),y+r*sin(a))
      }
      for(const s of sides)line(x,y,x+s*(r-1)*cos(t),y+s*(r-1)*sin(t))
    }
    function dust(i,x,y){
      for(let j=0;j<8;j++){
        const k=(i+j*5)%8
        dot(x-k,y-round((1+j%4)*k/8))
        if(j%3===0)dot(x-k-1,y-round((1+j%4)*k/8))
      }
    }
    race('formel','Formelrenner',(i,t)=>{
      const x=cx-13+round(3*sin(t)),y=ground-10
      sprite(x,y,[
        '#####.......................',
        '..##........###.............',
        '..##.....####.#.............',
        '..##....########............',
        '..##################........',
        '######.#################..##',
        '.....#######################',
        '......######################'
      ])
      for(const a of [x+4,x+21])wheel(a,y+7,2,t*3)
      dust(i,x-1,y+8);road(i)
    })
    race('cross','Motocross',(i,t)=>{
      const x=cx+round(3*sin(t)),y=ground-3-round(.5+.5*cos(t))
      const lift=round(1.5*max(0,sin(t)))
      wheel(x-6,y,2,t*3);wheel(x+6,y-lift,2,t*3)
      line(x-6,y,x,y);line(x-6,y,x-2,y-2)
      line(x+6,y-lift,x+3,y-4-lift)
      line(x-3,y-2,x+4,y-2-lift)
      line(x-1,y-3,x+1,y)
      sprite(x-1,y-6,['###','##.','###'])
      line(x,y-4,x-2,y-2);line(x,y-4,x+4,y-4-lift)
      dust(i,x-9,y+2);road(i)
    })
    race('drag','Dragster',(i,t)=>{
      const x=cx-11+round(5*sin(t)),y=ground-10
      line(x-2,y+1,x+5,y+1);line(x+2,y+1,x+4,y+4)
      wheel(x+4,y+6,3,t*2);wheel(x+23,y+8,1,t*3)
      sprite(x+7,y+3,['###................','####.###...........','#########..........','#############......','###################','#############......'])
      for(let j=0;j<4;j++)line(x+5+j,y+3,x+4+j,y+2)
      for(let j=0;j<3;j++){
        const d=(i+2*j)%6
        line(x-1,y+4+j,x-3-d,y+4+j)
        dot(x-5-d,y+4+j)
      }
      road(i)
    })
    race('ziel','Zielflagge',(i,t)=>{
      const x=cx-10
      line(x,0,x,ground);line(x-1,0,x-1,ground)
      for(let j=0;j<20;j++){
        const y=1+round(sin(t-j*.32))
        for(let k=0;k<8;k++)if((floor(j/3)+floor(k/2))%2===0)dot(x+j+1,y+k)
      }
      for(const s of sides)for(let j=0;j<3;j++){
        const a=cx+s*(13+(i+3*j)%8)
        line(a,3+2*j,a+s*2,3+2*j)
      }
    },6)
    race('tacho','Drehzahlmesser',(i,t)=>{
      const x=cx-1,angle=PI*(1.5-.46*cos(t))
      for(let j=0;j<=16;j++){
        const a=PI+j*PI/16,r=j%4===0?6:8
        line(x+r*cos(a),ground+r*sin(a),x+10*cos(a),ground+10*sin(a))
      }
      line(x,ground-1,x+8*cos(angle),ground-1+8*sin(angle))
      spark(x,ground-1,2)
      for(let j=0;j<5;j++){
        if(j===0||j/5<.5-.5*cos(t))line(x-14,ground-j*2,x-19,ground-j*2)
      }
      const gear=round(1.5-1.5*cos(t))
      const readout=[
        ['..#','.##','..#','..#','.###'],
        ['###','..#','###','#','###'],
        ['###','..#','###','..#','###'],
        ['#.#','#.#','###','..#','..#']
      ]
      sprite(x+15,3,readout[gear])
      for(let j=0;j<=gear;j++)line(x+13+j*2,ground-1,x+13+j*2,ground)
    })
    race('drift','Driftkurve',(i,t)=>{
      const x=cx+round(4*sin(t)),y=cy
      const a=.43*sin(t)
      for(let j=-7;j<=7;j++)for(let k=-3;k<=3;k++){
        if(abs(j)===7&&abs(k)>1||abs(j)===6&&abs(k)===3)continue
        if(abs(j)===3&&abs(k)<2||abs(j)<2&&abs(k)===2)continue
        dot(x+j*cos(a)-k*sin(a),y+j*sin(a)+k*cos(a))
      }
      for(const s of sides)for(let j=0;j<12;j++){
        const u=x-6-j
        if((j+i)%6<5)dot(u,cy+s*2+round(2*sin(t-j*.23)-4*sin(a)))
        if(j%3===0)dot(u,cy+s*(2+(i+j)%4))
      }
      for(let j=0;j<3;j++)line(w-8+j,3+j,w-8+j,7-j)
    })
    race('ampel','Startampel',i=>{
      // The fifth light goes out with the others and the cars launch.
      for(let j=0;j<5;j++){
        const x=cx+(j-2)*7
        sprite(x-2,0,['.###.','#...#','#...#','#...#','.###.'])
        if(i>=j*3&&i<16){
          spark(x,2,2)
          if(i>j*3)for(const d of sides)line(x+d,1,x+d,3)
        }
      }
      line(cx-18,5,cx+18,5)
      for(const s of sides)line(cx+18*s,0,cx+18*s,ground)
      for(const s of sides){
        const start=cx+9*s
        const x=start+round(max(0,i-15)**2*(s>0?.55:.85))
        sprite(x-6,ground-4,['.....##','#...####','###########','.##.....##'])
        for(let j=0;j<3;j++){
          const d=(i+3*j)%8
          if(i<16)dot(x-7-d*.5,ground-2-d*.26)
          else line(x-7-d,ground-2,x-7,ground-2)
        }
      }
    },6)
    race('box','Boxenstopp',(i,t)=>{
      const x=cx-3,y=cy
      wheel(x,y,5,t);wheel(x,y,2,t*2)
      for(let j=0;j<5;j++){
        const a=t+j*tau/5
        line(x+3*cos(a),y+3*sin(a),x+4*cos(a),y+4*sin(a))
      }
      const d=round(4+4*cos(t))
      sprite(x+d,y-2,['......#####...','#############.','##############','......######..','.......###....','.......###....','.......###....','.......###....'])
      for(let j=0;j<3;j++)line(x-12,cy-3+3*j,x-9,cy-3+3*j)
    })
    race('monster','Monstertruck',(i,t)=>{
      const x=cx+round(3*sin(t)),y=ground-3,d=round(.5+.5*cos(t*2))
      sprite(x-10,y-7+d,[
        '........######......',
        '.......##..#.##.....',
        '.##########...###...',
        '####################',
        '.##################.',
        '......##....##......'
      ])
      for(const s of sides)wheel(x+s*6,y,3,t*2)
      dust(i,x-10,y+2);road(i)
    })
    race('rallye','Nachtrallye',(i,t)=>{
      const x=cx-7+round(3*sin(t))
      sprite(x-8,1,[
        '....########.....',
        '...##..#....#....',
        '..##...#.....#...',
        '.##############..',
        '##..##.##.##..##.',
        '################.',
        '####.######.####.',
        '.###........###..',
        '.###........###..'
      ])
      for(let j=0;j<4;j++){
        const a=x+9+j*4
        line(a,5-j,a+2,5-j);line(a,5+j,a+2,5+j)
      }
      for(let j=0;j<6;j++)dot((8*j+w-round(w*i/24))%w,(j*7+i)%4)
      road(i)
    })
    race('kurs','Rundkurs',(i,t)=>{
      const plot=q=>[cx+round((cx-5)*cos(q)),cy+round(4*sin(q)+sin(q*3))]
      for(let j=0;j<128;j++)dot(...plot(tau*j/128))
      // Each racer leaves a short luminous trail along its own side of the line.
      for(const s of sides){
        const a=t+s*(.55+.75*cos(t))
        const point=q=>[cx+round((cx-5+s)*cos(q)),cy+round((4+s)*sin(q)+sin(q*3))]
        for(let j=0;j<4;j++){
          const v=a-j*.12
          line(...point(v),...point(v-.12))
          if(j<2)line(...plot(v),...point(v))
        }
        spark(...point(a),2)
      }
      for(let j=0;j<4;j++)line(cx-4+j*2,cy-1+j%2,cx-3+j*2,cy-1+j%2)
    })
    race('wasser','Wasserrennen',(i,t)=>{
      const x=cx-9+round(3*cos(t)),y=round(1+cos(t*3))
      sprite(x,y,[
        '.......###...........',
        '.......##............',
        '......###....#.......',
        '.....##.######.......',
        '....##.....##....###.',
        '...###########.#####.',
        '##################...',
        '..#############......'
      ])
      dust(i,x-1,y+7)
      for(let j=0;j<w;j++)if((i*2+j)%7<5)dot(j,ground-((i*2+j)%7===3?1:0))
    })
    race('buggy','Dünenbuggy',(i,t)=>{
      const x=cx+round(2*sin(t))
      const dune=u=>ground-1+round(cos(u*.29+t*2))
      for(let j=0;j<w;j++)dot(j,dune(j))
      for(const s of sides){
        const u=x+s*7
        wheel(u,dune(u)-2,2,t*3)
        line(u,dune(u)-2,x,6)
      }
      sprite(x-6,1,['...#######...','..##.....##..','..#.###...#..','.##.###...##.','#############','.###########.'])
      dust(i,x-10,8)
    })
    race('kart','Kartbahn',(i,t)=>{
      const x=cx-10+round(5*cos(t)),y=ground-10
      sprite(x,y,['......####..........','.....######.........','.....###..#.........','......####...#......','....#.########......','....###.....##......','.##################.','####################'])
      for(const d of [3,15])wheel(x+d,y+7,2,t*3)
      for(let j=0;j<3;j++){
        const a=(i+j*3)%8
        spark(x-1-a,y+5-round(a/2),j===1?2:1)
      }
      road(i)
    })
    race('reifen','Burnout',(i,t)=>{
      const x=cx+5+round(2*cos(t))
      wheel(x,5,5,t);wheel(x,5,4,t*3)
      for(let j=0;j<7;j++){
        const a=t+j*tau/7
        line(x,5,x+3*cos(a),5+3*sin(a))
      }
      for(let j=0;j<4;j++){
        const k=(i+6*j)%24
        wheel(x-5-k,8-round(k/4),1+floor(k/9),t)
      }
      line(2,ground,x+10,ground)
    })
    race('helm','Rennhelm',(i,t)=>{
      const x=cx-7+round(2*cos(t))
      sprite(x,0,['.....#######....','...###########..','..####.....####.','.###...########.','.###.##........#','####.#.........#','#####.##########','########....####','.###############','..############..','....####........'])
      const a=x+8+i%6
      line(a,4,a-1,5)
      for(const s of sides)for(let j=0;j<3;j++){
        const x=cx+s*(12+(i+2*j)%8)
        line(x,cy-2+2*j,x+s*2,cy-2+2*j)
      }
    },6)
  }
})()
