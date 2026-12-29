// A white stork on the western migration route via the Strait of Gibraltar.
// All four shots use one articulated side view. Preserve pose across cuts.
(() => {
  globalThis.wildStory=(w,h)=>drawFilm(w,h,({cx,loop,dot,line,sprite})=>{
    const {round,max,min,sin,cos,PI}=Math
    const base=h-1
    const stamp=(x,y,p)=>sprite(x,y,p.split('/'))
    const shot=(id,name,paint)=>loop('storch-'+id,name,6,28,paint,'Vögel')
    function ease(q){
      q=max(0,min(q,1))
      return q*q*(3-2*q)
    }
    // Airborne, the neck extends forward and both legs trail the tail.
    // In the shallows, bend the neck forward to dip the beak into the water.
    function stork(x,y,flight,beat,dip=0){
      x=round(x);y=round(y)
      const reach=round(4*flight+2*dip)
      const head=x+4+reach,top=round(y-4+flight*2+5*dip)
      for(const s of [-1,1]){
        const ankle=x+s-round(flight*8)
        line(x+s,y+1,ankle,y+4-3*flight)
        line(ankle,y+4-3*flight,ankle+1-3*flight,y+4-3*flight)
      }
      stamp(x-6,y-1,'...########/..#########/##########')
      line(x+3,y,head,top+1);line(x+4,y,head+1,top+1)
      stamp(head,top,'.###/##.##/####')
      line(head+4,top+1,head+9,top+1+3*dip)
      const elbowX=x-1-2*flight,elbowY=y-3*beat
      const tipX=x-7-2*flight,tipY=y-4*beat
      line(x+1,y,elbowX,elbowY);line(elbowX,elbowY,tipX,tipY)
      line(x+2,y,tipX+2,tipY+(beat>0?1:-1))
      line(x+2,y-1,tipX+3,tipY)
      dot(tipX+1,tipY+1)
      if(beat>.25)dot(tipX-1,tipY)
    }
    function roof(x,y){
      line(x-7,y+4,x,y);line(x,y,x+7,y+4)
      line(x-4,y+3,x-4,y+6);line(x+4,y+3,x+4,y+6)
      stamp(x-1,y+3,'###/#.#')
    }
    function waves(time){
      for(let x=0;x<w;x++){
        if(sin(x*.74+time)>.18)dot(x,base)
        if(cos(x*.5-time)>.68)dot(x,base-1)
      }
    }
    shot('dach','Abschied vom Horst',(i,t)=>{
      const lift=ease((i-6)/12),pan=round(27*ease((i-8)/20))
      const nest=12-pan
      stamp(nest-9,8,'##..###..####..#.##/.#################/....####..####')
      line(nest-8,8,nest-11,6);line(nest+7,8,nest+11,6)
      roof(30-pan,6);roof(45-pan,8);roof(62-pan,7)
      stamp(w-8-pan*.2,0,'..###/######')
      stork(12+(cx-12)*ease((i-5)/21),4+sin(t)*.55,lift,sin(3*t)*ease(i/5))
    })
    shot('berge','Aufwind über den Bergen',(i,t)=>{
      // Pan over a distant ridge while the other birds spiral up behind.
      for(let j=0;j<5;j++){
        const x=9+18*j-i*1.35,y=base-2-j%2
        line(x-10,base,x,y);line(x,y,x+9,base)
        if(j%2)stamp(x-2,y+1,'#####/#.#.#')
      }
      for(let j=0;j<3;j++){
        const a=t+j*PI*.72,x=4+6*cos(a),y=4+2*sin(a)
        for(const s of [-1,1])line(x,y,x+3*s,y-1-sin(a*2))
      }
      stork(cx+4*sin(t*.5),4-.6*sin(t),1,.95*sin(2*t))
    })
    shot('meerenge','Straße von Gibraltar',(i,t)=>{
      const x=7-i*.8
      // Steep northern face and gentler slope of the Rock of Gibraltar.
      for(let y=3;y<=base;y++)line(x-4-y*.5,y,x+(y-3)*1.6,y)
      stamp(x-4,2,'####')
      const boat=w-6-i*.8
      stamp(boat,base-4,'...#/..##/.###/#######/.#####')
      waves(2*t)
      stork(cx+4*sin(t),4+.65*sin(2*t),1,sin(3*t))
    })
    shot('rast','Rast am Wasser',(i,t)=>{
      const settle=ease(i/12),x=cx+3*sin(t*.5),y=4+(base-9)*settle
      const tree=round(8-9*(1-settle))
      line(tree,3,tree,base);line(tree,6,tree-4,3);line(tree,5,tree+4,3)
      stamp(tree-7,1,'...#########/###############/.#####..######')
      const dip=ease((i-13)/6)-ease((i-20)/6)
      waves(2*t)
      for(let j=0;j<3;j++)line(w-3,base,w-5+2*j+sin(t+j),5+j%2)
      stork(x,y,1-settle,sin(3*t)*(1-settle),dip)
      if(i>=19)for(const s of [-1,1])line(x+15+s*2,base-1,x+15+s*(i-17),base-1)
    })
  })
})()
