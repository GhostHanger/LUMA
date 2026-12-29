// Paris, 1889. Follow a hot rivet to the rising ironwork, then the tower's
// beacon and the souvenir postcard visitors could send from the exhibition.
(() => {
  globalThis.fairStory=(w,h)=>drawFilm(w,h,({cx,loop,dot,line,sprite,spark})=>{
    const {round,max,min,abs,sin,cos,PI}=Math
    const base=h-1
    const shot=(id,title,draw)=>loop('paris-'+id,title,7,28,draw,'Jahrmarkt')
    const stamp=(x,y,s)=>sprite(x,y,s.split('/'))
    const both=draw=>{draw(-1);draw(1)}
    const clamp=v=>min(1,max(0,v))
    // The arch and two platforms are retained as the tower is assembled
    // and as the skyline recedes into the postcard.
    const iron=[
      '.......#','......###','.......#','......#.#','......#.#','....#######',
      '.....#.#.#','...#########','...###...###','..##.......##','####.......####'
    ]
    function tower(x,rows=11){
      sprite(x-7,base+1-rows,iron.slice(11-rows))
    }
    function pavilions(depth){
      both(s=>{
        const x=cx+15*s-5
        sprite(x,base+1-depth,['.....#','....###','...#.#.#','..#######','###########','##.#.#.#.##','##.#.#.#.##'].slice(0,depth))
      })
    }
    shot('niet','Die erste Niete',i=>{
      const rise=round(clamp((i-19)/8)*9)
      const y=8+rise
      line(1,y,w-2,y);line(1,y+2,w-2,y+2)
      for(let x=3;x<w;x+=5)dot(x,y+1)
      const f=clamp(i/9)
      if(i<10){
        const x=3+(cx-3)*f,v=y-2-5*4*f*(1-f)
        stamp(x-1,v,'###/.#')
        dot(x-3,v-1);dot(x-5,v)
      }else stamp(cx-2,y-(i<15?2:1),i<15?'.###/..#':'#####')
      const a=PI*.38*(1-clamp((i-10)/5)+clamp((i-16)/7))
      const x=cx+10-10*cos(a),v=6-6*sin(a)+rise
      line(cx+12,6+rise,x,v)
      stamp(x-2,v-1,'#####/#####/.###')
      if(i>=15)for(let k=0;k<7;k++){
        const d=i-14,b=(k+1)*PI/8
        dot(cx+2*d*cos(b),y-2-d*sin(b)+.055*d*d)
      }
      if(i>19)tower(cx,1)
    })
    shot('bau','Eisen über Paris',i=>{
      const rows=1+round(10*clamp(i/24)),top=base-rows+1
      tower(cx,rows)
      both(s=>{
        const x=cx+s*(12+round(13*clamp((i-20)/7))),y=max(0,top-5)
        line(x,base,x,y);line(x+2*s,base,x+2*s,y)
        for(let j=base;j>y+1;j-=2)line(x,j,x+2*s,j-2)
        line(x+5*s,y+1,x-9*s,y+1);line(x-6*s,y+1,x,y-1)
        const p=((i+(s>0?4:0))%8)/8,u=x-s*(4+4*p),v=y+2+(base-y-3)*(1-p)
        line(u,y+1,u,v);line(u-2,v,u+2,v)
        if(p>.7&&top>2)spark(cx+s*min(6,top*.6),top-1,2)
      })
      pavilions(round(7*clamp((i-21)/6)))
    })
    shot('licht','Lichter der Weltausstellung',(i,t)=>{
      tower(cx);pavilions(7)
      const s=cos(t*1.5)>0?1:-1,reach=round(cx*abs(cos(t*1.5)))
      if(reach>3){
        line(cx+2*s,base-10,cx+s*reach,base-10)
        line(cx+3*s,base-10,cx+s*reach,base-7)
      }
      both(side=>{
        for(let j=0;j<4;j++){
          const x=cx+side*(10+j*3)
          dot(x,base-1,Number(i>2*j+2));dot(x,base-2,Number(i>2*j+2))
        }
        const x=cx+side*round(10-10*clamp((i-5)/16))
        if(i<22)stamp(x-1,base-2,'..#/.##/#.#')
        if(i>7&&i<24)spark(cx+17*side,2,1+Number(sin(t*4+side)>.4))
      })
    })
    const city=ledText({text:'PARIS',font:'tiny',spacing:1},h)
    const year=ledText({text:'1889',font:'tiny',spacing:1},h)
    shot('karte','Eine Postkarte aus Paris',i=>{
      pavilions(round(7*(1-clamp(i/5))))
      const move=round(11*clamp((i-4)/8)),x=cx-move
      tower(x)
      if(i<5)line(cx-3,base-10,cx-round(cx*(1-i/5)),base-9)
      if(i>=5){
        const u=cx+13-move
        line(u-2,0,u-2,base)
        for(const [text,dx,y] of [[city,0,0],[year,2,h-5]]){
          text.pixels.forEach((v,j)=>{
            if(v)dot(u+dx+j%text.width,y+Math.floor(j/text.width)-3)
          })
        }
      }
      if(i>=12){
        for(let j=0;j<h;j+=2)dot(0,j)
        const d=i-12
        if(d<9)spark(x+6,3,d<5?2:1)
      }
    })
  })
})()
