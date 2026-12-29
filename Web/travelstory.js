// Hamburger Hafengeburtstag. The waterline stays fixed through the parade,
// the camera looks down on the tugboats for their ballet, then back to shore.
(() => {
  globalThis.travelStory=(w,h)=>drawFilm(w,h,({cx,loop,dot,line,sprite,spark})=>{
    const {round,floor,max,min,cos,sin,PI}=Math
    const base=h-1,tau=2*PI
    const shot=(id,name,draw)=>loop('elbe-'+id,name,7,28,draw,'Hafen')
    const stamp=(x,y,p)=>sprite(round(x),round(y),p.split('/'))
    const both=draw=>{for(const s of [-1,1])draw(s)}
    function river(i){
      for(let x=0;x<w;x++){
        const d=cos(x*.85+i*tau/14)
        if(d>0)dot(x,base)
        if(h>11&&d<-.5)dot(x,base-1)
      }
    }
    function elphi(i,offset=0){
      // Glass wave, illuminated windows and old brick warehouse.
      const x=w-16+offset
      stamp(x,1,'.............#/##..........##/###........###/#..##....##..#/#....####....#/#............#/##############/##.#.#.#.#.#.#/##############')
      for(let j=0;j<5;j++)if((j+floor(i/6))%3)dot(x+2+j*2,6)
    }
    function waterSalute(x,y,s,i){
      for(let k=0;k<8;k++){
        const d=(i+k*3)%24/24
        dot(x+s*9*d,y-5*sin(d*PI)+3*d)
      }
    }
    function tug(x,y,s){
      stamp(x-4,y-4,'...##/..####/..#..#/#########/.#######')
      dot(x+s*5,y-1)
    }
    shot('einlauf','Einlaufparade',i=>{
      const x=round((w+28)*i/28)-27
      elphi(i);river(i)
      // Foreground ship masks the concert hall and clears the quay.
      for(let u=x-1;u<=x+27;u++){
        const top=u<x+20 ? (u<x+6 ? 1:0) : min(6,u-x-20)
        for(let v=top;v<=9;v++)dot(u,v,0)
      }
      for(const [offset,height] of [[5,5],[12,7],[19,6]]){
        const m=x+offset,y=7-height
        line(m,y,m,7)
        for(let k=1;k<height;k++)if(k!==3)line(m-1,y+k,m-min(5,k+1),y+k)
        line(m,y,m-2,y+(i%6<3?0:1))
      }
      line(x+19,1,x+25,7)
      stamp(x,7,'###########################/.#######################/...###################')
    })
    shot('wasser','Wassersalut',i=>{
      const p=i/27
      elphi(i,2*i)
      river(i)
      // Two tugs meet bow to bow. The fountains arc away from the piers.
      both(s=>{
        const delay=s<0?0:8
        const u=max(0,(i-delay)/(27-delay))
        const x=round(cx+s*(7+(cx-1)*(1-u)**2)),y=9-round(3*p**3)
        const d=min(24,max(0,(i-delay)*3))
        for(let k=0;k<d;k+=3){
          const q=(i+k)%24/24
          dot(x-9*s*q,y-3-5*sin(q*PI)+3*q)
        }
        tug(x,y,-s)
      })
    })
    shot('ballett','Schlepperballett',i=>{
      // Plan view. A pair of tugs turns around the same point, each towing
      // its own curved wake. The two bows point back at one another at the cut.
      const a=i/27*tau
      const position=(s,r)=>[cx+s*(7+7*sin(r)**2)*cos(r),5+s*3.5*sin(r)]
      both(s=>{
        const [x,y]=position(s,a),u=s*cos(a),v=s*sin(a)
        for(let k=0;k<9;k++){
          const [px,py]=position(s,a-.2*k)
          if(k%2===0)dot(px+3*u,py+v)
        }
        for(let k=-1;k<=1;k++)line(x-4*u-k*v,y-2*v+k*u,x+3*u-k*v,y+2*v+k*u)
        line(x-u-v,y-v+u,x-u-2*v,y-v+2*u)
        dot(x-u,y-v,0)
      })
      for(let j=0;j<8;j++)dot(2+(w-5)*(j%2),1+floor(j/2)*3)
    })
    shot('finale','Lichter über der Elbe',i=>{
      river(i)
      elphi(i,max(0,36-2*i))
      if(i<12)both(s=>{
        const x=cx+s*(7+i*i/6),y=min(9,6+i)
        tug(x,y,s)
        if(i>2)waterSalute(x,y-3,-s,i)
      })
      for(const [x,y,start] of [[7,3,3],[cx-2,4,9],[13,3,13]]){
        const age=i-start
        if(age<0||age>13)continue
        if(age<4){
          line(x,9-age,x,8-age)
          continue
        }
        const r=(age-3)*.65
        if(age<6)spark(x,y,3)
        for(let j=0;j<12;j++){
          const a=j*tau/12
          if(age>10&&j%2===0)continue
          dot(x+1.4*r*cos(a),y+r*sin(a)+max(0,age-7)**2*.14)
        }
        dot(x+2*sin(age),base)
      }
    })
  })
})()
