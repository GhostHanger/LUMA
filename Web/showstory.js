// Inspired by the 1878 Palo Alto motion study and the later zoopraxiscope.
// Original horse poses. Twelve cameras fire in sequence, then a rotating glass
// disc brings the motion back to life. The final hold shows the gathered gallop.
(() => {
  globalThis.showStory=(w,h)=>drawFilm(w,h,({cx,loop,dot,line,sprite,spark})=>{
    const {round,floor,sin,cos,PI}=Math
    const base=h-1
    const scene=(id,title,draw)=>loop('studie-'+id,title,7,28,draw,'Kino')
    const stamp=(x,y,s)=>sprite(x,y,s.split('/'))
    const year=ledText({text:'1878',font:'classic',spacing:1},h)
    const start=cx-17
    function cameras(exposure,top){
      for(let j=0;j<12;j++){
        const x=start+j*3
        stamp(x,top,'##/##')
        if(j===exposure)spark(x,top-1,2)
        else dot(x+1,top+1,0)
      }
      line(start-2,top+2,start+36,top+2)
    }
    function pony(x,y,stride){
      stamp(x,y,'........#./.......####/.......##.#/.########/##.#####/#..#...#')
      const legs=['..##..##/...#.#','..##...##/..#.....#','..#.....#/.#.......#','...#...#/..#...#','...#..#./....#.#','...#..#./....##']
      stamp(x,y+5,legs[stride%6])
    }
    scene('zeit','Palo Alto 1878',i=>{
      const rise=round(12*Math.max(0,i-15)/12)
      year.pixels.forEach((v,j)=>{
        if(v)dot(cx-20+j%year.width,floor(j/year.width)-rise)
      })
      const x=cx+7
      stamp(x,-rise,'.....#####/....#######/..##.#.#.#.#/####.#.#.#.##/####.#.#.#.##/..##.#.#.#.#/....#######/.......#')
      for(const s of [-1,0,1])line(x+7,7-rise,x+7+5*s,base-rise)
      if(i>5&&i<12)spark(x-2,4,3-Math.abs(i-8))
      if(i>15)cameras(-1,13-rise)
    })
    scene('reihe','Zwölf Kameras',i=>{
      const x=start-8+round(i*1.65),j=floor((x+5-start)/3)
      cameras(j,1)
      for(let k=0;k<12;k++)dot(start+k*3,base)
      pony(x,4,i)
      if(i>=24){
        for(let v=0;v<h;v++)for(let u=0;u<w;u++){
          if(Math.abs(cx-u)>(28-i)*5)dot(u,v,0)
        }
      }
    })
    scene('scheibe','Die Glasscheibe',(i,t)=>{
      const x=cx-13
      for(let j=0;j<60;j++){
        const a=PI*j/30
        dot(x+7*cos(a),5+5*sin(a))
      }
      for(let j=0;j<8;j++){
        const a=t/2+j*PI/4
        line(x+4*cos(a),5+3*sin(a),x+5*cos(a),5+4*sin(a))
      }
      spark(x,5,2)
      const reach=Math.min(1,i/9)
      stamp(x+6,3,'####/#####/#####/####')
      for(const s of [-1,1])line(x+11,5+s,x+11+9*reach,5+s*(1+4*reach))
      if(i>=8){
        const p=cx+9
        pony(p,2,i-8)
        line(p-2,base,p+12,base)
        line(p-2,0,p-2,base);line(p+12,0,p+12,base)
      }
    })
    // Offsets for rear and front knees, then the four hoof positions.
    // One foot lands at a time. At phase 7 all four are clear of the track.
    const poses=[
      [[1,3,2],[4,5,3],[-1,-3,2],[0,-1,2]],
      [[0,2,3],[2,4,3],[0,-2,2],[1,0,2]],
      [[-1,-1,3],[1,1,3],[2,1,2],[3,4,2]],
      [[-2,-4,2],[-1,-2,3],[2,2,3],[4,5,3]],
      [[-1,-3,2],[-2,-4,2],[1,0,3],[2,2,3]],
      [[0,-1,2],[-1,-3,2],[0,-2,3],[1,0,3]],
      [[1,1,2],[0,-1,2],[-1,-3,2],[0,-2,3]],
      [[1,2,2],[1,2,2],[-1,-2,2],[-1,-2,2]]
    ]
    scene('flug','Alle vier Hufe in der Luft',i=>{
      const step=Math.min(i,23),phase=step%8,lift=phase===7?1:0
      const x=cx-8,y=base-9-lift
      stamp(x,y,'..............#.#/.............#####/............####.##/..####.....#########/###############...##/##############/.############')
      for(let j=0;j<7;j++){
        const v=y+4+j*.45+sin(step*.7-j*.6)
        dot(x-j,v);if(j<5)dot(x-j,v+1)
      }
      poses[phase].forEach(([knee,hoof,drop],j)=>{
        const u=x+[1,4,10,13][j]
        line(u,y+6,u+knee,y+7);line(u+knee,y+7,u+hoof,y+6+drop)
      })
      for(let u=0;u<w;u++)if((u+2*step)%6<3)dot(u,base)
      if(i>=23)for(const s of [-1,1]){
        const a=cx+16*s
        line(a,base-2,a+4*s,base-2)
        dot(a+s,base-3);dot(a+s,base-1)
      }
    })
  })
})()
