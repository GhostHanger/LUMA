// Emergency scenes. Rotating beacons use moving rays rather than full-panel flashes.
(() => {
  const {round,max,abs,sin,cos,PI}=Math
  const sides=[-1,1]
  globalThis.drawRescue=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const ground=h-1
    const scene=(id,name,paint,speed=7)=>loop('rescue-'+id,name,speed,24,paint,'Einsatzkräfte')
    function beacon(x,y,i){
      line(x-1,y,x+1,y)
      for(const s of sides){
        const d=2+(i+(s>0?3:0))%6
        line(x+s*d,y,x+s*(d+2),y-1)
      }
    }
    function wheels(i,x,...axles){
      for(const d of axles){
        sprite(x+d-2,ground-3,['.###.','##.##','##.##','.###.'])
        dot(x+d+(i%3)-1,ground-2,0)
      }
      for(let j=0;j<w;j++)if((j+round(i*w/12))%8<4&&axles.every(d=>abs(j-x-d)>2))dot(j,ground)
    }
    function water(i){
      for(let j=0;j<w;j++){
        const d=(j+round(w*i/24))%8
        if(d<6)dot(j,ground-(d===2?1:0))
      }
    }
    scene('feuerwehr','Feuerwehr',(i,t)=>{
      const x=cx-14,y=ground-10
      sprite(x,y,[
        '##################..........',
        '#..#..#..#..#..#.#..........',
        '##################.######...',
        '...................#...###..',
        '##################.#...#.##.',
        '#....#....#....###.#...#..##',
        '############################',
        '############################',
        '############################'
      ])
      beacon(x+22,y+1,i)
      wheels(i,x,4,11,23)
      for(let j=0;j<3;j++){
        const u=x-2-(i+3*j)%8
        line(u,4+2*j,u-2,4+2*j)
      }
      line(x+28,6,x+32+i%3,ground-2)
    })
    scene('polizei','Streifenwagen',(i,t)=>{
      const x=cx-12+round(3*sin(t)),y=ground-9
      sprite(x,y+1,[
        '.......#########........',
        '......##...#...##.......',
        '.....##....#....##......',
        '.######################.',
        '####.......###.......###',
        '########################',
        '########################'
      ])
      beacon(x+11,y,i)
      wheels(i,x,5,18)
      for(let j=-1;j<=1;j++)line(x+25,6,x+28+i%3,6+2*j)
    })
    scene('sanitaeter','Rettungswagen',(i,t)=>{
      const x=cx-12,y=ground-10
      sprite(x,y,[
        '.##############.........',
        '###############.........',
        '######...######.#####...',
        '####.......####.#...##..',
        '####.......####.#....##.',
        '######...######.########',
        '###############.#####..#',
        '########################',
        '########################'
      ])
      beacon(x+18,y+1,i)
      wheels(i,x,4,19)
      for(const s of sides)line(x+24,6,x+29+round(2*sin(t*3)),6+s*2)
      for(let j=0;j<3;j++)line(x-2-j,3+2*j,x-3-j-i%4,3+2*j)
    })
    scene('loeschen','Wasser marsch!',(i,t)=>{
      sprite(2,2,['..###..','.#####.','..##...','#######','####...','.###...','.#.#...','##.##..'])
      line(7,5,11,4);line(9,4,11,3)
      line(2,5,0,ground)
      const reach=w-19+round(3*sin(t*2))
      for(let j=0;j<reach;j++){
        const u=j/reach
        if((i+j)%5)dot(11+j,4-4*u*(1-u)*3+3*u)
      }
      const x=w-8
      for(let j=-5;j<=5;j++){
        const length=round((7-abs(j))*(.6+.35*sin(t*3+j)))
        line(x+j,ground,x+j,ground-length)
        if(length>3)dot(x+j,ground-1,0)
      }
      for(let j=0;j<4;j++)dot(x-3+2*j,5-(i+3*j)%5)
      line(0,ground,w-1,ground)
    })
    scene('leiter','Drehleiter',(i,t)=>{
      sprite(2,6,['#################..','####...###.##..##..','###################','.#.#.#.#.....#.#...','.###.###.....###...'])
      const a=20+round(5*cos(t))
      for(let j=0;j<=a;j++){
        const x=10+j,y=6-round(6*j/a)
        dot(x,y);dot(x,y+2)
        if(j%3===0)dot(x,y+1)
      }
      sprite(10+a,0,['#...#','#####','#####'])
      const x=w-7
      for(let j=0;j<3;j++){
        line(x+3*j,0,x+3*j,ground)
        dot(x+3*j+1,1+j*2)
        if((i+j)%6<3)dot(x+3*j+1,7)
      }
      line(0,ground,w-1,ground)
    },6)
    scene('ring','Rettungsring',(i,t)=>{
      const x=cx+round(3*sin(t)),y=cy
      for(let j=0;j<72;j++){
        const a=2*PI*j/72
        for(let r=3;r<=5;r++)if(r!==4||cos(4*a+2*t)>.15)dot(x+r*cos(a),y+r*sin(a))
      }
      for(const s of sides){
        for(let j=0;j<10;j++)dot(x+s*(5+j),cy+round(2*sin(t*2+j*.45)))
        dot(x+s*15,cy)
      }
      for(let j=0;j<w;j++)if(sin(j*.85+2*t)>.15)dot(j,ground)
    })
    scene('boot','Seenotrettung',(i,t)=>{
      // Keep the hull on the waterline and let the searchlight sweep the swell.
      const x=cx-15+round(2*cos(t)),y=ground-9
      sprite(x,y,['........#','........#','......########','......#..#..###','.....##..#....##......##','....############...####','######################','.###..##..##..##..##','...###############'])
      beacon(x+10,y+1,i)
      for(let j=0;j<4;j++){
        const d=(i+2*j)%8
        dot(x-d,ground-2-3*sin(PI*d/8))
      }
      const u=w-6+round(3*sin(t)),v=ground-3+round(sin(t*2))
      sprite(u-2,v,['.###.','#...#','.###.'])
      for(const s of sides)line(x+14,y+2,u+4*s,v-1-3*(1-cos(t)))
      for(let j=0;j<w;j++)if(sin(j*.7+2*t)>.1)dot(j,ground)
    })
    scene('koffer','Erste Hilfe',(i,t)=>{
      const x=cx+round(2*sin(t))
      sprite(x-8,0,['.....#######.....','....##.....##....','.###############.','#...............#','#...............#','#...............#','#...............#','#...............#','#...............#','#...............#','.###############.'])
      spark(x,6,3)
      for(const s of sides)for(let k=0;k<2;k++){
        const p=(i+k*6)%12
        if(p<9)spark(x+s*(11+p),cy+round(2*sin(t+s)),p<5?2:1)
      }
    },6)
    scene('berg','Bergwacht',(i,t)=>{
      const x=round(cx-5*sin(t)),y=2+round(sin(t*2))
      for(let d=-7;d<=7;d++){
        dot(8+d,ground-8+abs(d))
        dot(w-9+d,ground-8+abs(d))
      }
      line(x,0,x,y+1)
      sprite(x-4,y+1,['..#####..','.#..#..#.','#..###..#','#...#...#','.#######.','.#.....#.'])
      for(let j=0;j<4;j++)dot(x-5+j*3,y+7)
      line(0,ground,w-1,ground)
    })
    scene('suche','Suchhund',(i,t)=>{
      const x=cx-9+round(3*cos(t)),d=round(2*sin(t*3))
      sprite(x,2,['...........#.#...','..........####...','..........#######','.#####.#########.','#############....','..#########......'])
      line(x,6,x-4,3+d)
      for(const j of [3,9])for(const s of sides)line(x+j,7,x+j+s*d,ground)
      for(let j=0;j<4;j++){
        const a=(w+11*j-round(i*w/24))%w
        if(abs(a-x-6)>11){dot(a,8);dot(a+1,9);dot(a+2,8)}
      }
      spark(x+17,4,i%8<4?2:1)
    })
    scene('licht','Blaulicht',(i,t)=>{
      sprite(cx-7,1,['....#######....','...#########...','..###########..','..###########..','..###########..','..###########..','..###########..','..###########..','.#############.','###############'])
      const x=cx+round(3*cos(t*2))
      for(let y=3;y<=7;y++){dot(x,y,0);dot(x+1,y,0)}
      for(const s of sides)for(const d of [-1,0,1]){
        const u=(i+3+d)%6
        line(cx+s*(8+u),cy+d*(2+u*.3),cx+s*(12+u),cy+d*(3+u*.3))
      }
    })
    scene('heli','Suchscheinwerfer',(i,t)=>{
      const x=cx-6+round(3*sin(t))
      sprite(x,1,['.....#.....','..#######..','#####...##.','###########','..#######..'])
      line(x-6,1,x+1,3);line(x-6,0,x-6,3)
      const r=round(6+3*cos(t*6))
      line(x+5-r,0,x+5+r,0)
      const spot=cx+round(14*sin(t))
      for(const s of sides)line(x+5,6,spot+s*3,ground-1)
      line(spot-4,ground,spot+4,ground)
      for(let j=1;j<w;j+=5)dot(j,ground)
    })
    scene('wache','Strandwache',(i,t)=>{
      const x=10
      sprite(x-6,0,['...#######...','..#########..','......#......','..#...#...#..','..#########..','...#.....#...','...#######...','...#.....#...','..#.......#..','..#.......#..'])
      line(x+4,1,x+4,4)
      for(let j=0;j<7;j++){
        const y=1+round(sin(t-j*.45))
        line(x+5+j,y,x+5+j,y+1)
      }
      const z=w-10+round(3*sin(t))
      sprite(z-4,6+round(sin(t*2)),['..#####..','.##...##.','##.....##'])
      water(i)
    })
    const text=ledText({text:'112',font:'tall',bold:true,spacing:1},h)
    scene('notruf','Notruf 112',(i,t)=>{
      text.pixels.forEach((v,j)=>{if(v)dot(cx-1+j%text.width,Math.floor(j/text.width))})
      const x=cx-16+round(sin(t)),y=1+round(.6*sin(i*PI/3))
      sprite(x,y,['.###.....','####.....','###......','###......','.###.....','..###..##','...######','....####.'])
      for(let j=0;j<2;j++){
        const d=(i+j*6)%12
        if(d<6)line(x+5+d,1,x+7+d,3)
      }
    },6)
    scene('hydrant','Hydrant',(i,t)=>{
      sprite(cx-6,1,['....#####....','...#######...','..#########..','###.......###','######.######','###.......###','...#######...','...#######...','..#########..','.###########.'])
      for(const s of sides)for(let j=0;j<16;j++){
        const y=5-round(j*.75-.068*j*j+sin(t*2+j*.3))
        if((j+i)%7<5)dot(cx+s*(7+j),y)
        if((j+i)%3===0)dot(cx+s*(7+j),y+1)
      }
    })
    scene('warnung','Warndreieck',(i,t)=>{
      for(const s of sides){
        // The glint runs from the apex to each corner.
        for(let j=0;j<=ground;j++){
          const x=cx+s*round(j*.85)
          dot(x,j);dot(x+s,j)
          if((i-j+12)%12<3)dot(x+2*s,j)
        }
        const u=cx+s*15
        sprite(u-3,ground-4,['...#','..###','..#.#','.#####','#######'])
        for(let j=0;j<2;j++){
          const p=(i+12*j+3*s+24)%24
          if(p>19)continue
          const x=cx+s*(21-p*.45)
          line(x,2,x+2*s,0);line(x,2,x+2*s,4)
        }
      }
      line(cx-8,ground,cx+8,ground)
      line(cx,3,cx,6);dot(cx,8)
      if(i%12<5)for(const d of sides)line(cx+d,4,cx+d,5)
    },6)
  }
})()
