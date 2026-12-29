// Small digital scenes. The game loop supplies the phase in radians.
(() => {
  globalThis.drawCyber=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {sin,cos,PI,round,floor,abs,max,min}=Math
    const scene=(id,title,paint,n=24,speed=7)=>loop('cyber-'+id,title,speed,n,paint,'Cyber')
    const stamp=(x,y,s)=>sprite(x,y,s.split('/'))
    function text(s,x=0,chars=99,y=0,font='classic'){
      const {width,pixels}=ledText({text:s,font,spacing:1},h)
      pixels.forEach((v,j)=>{if(v&&j%width<chars)dot(x+j%width,y+floor(j/width))})
      return width
    }
    const box=(x,y,a,b)=>{line(x,y,a,y);line(a,y,a,b);line(a,b,x,b);line(x,b,x,y)}
    const bits=['.#./##./.#./.#./###','###/#.#/#.#/#.#/###']
    scene('boot','Systemstart',i=>{
      const x=cx-19
      stamp(x,3,'#/.#/..#/.#/#')
      const chars=min(29,i*2,5*(26-i))
      const width=text('BOOT!',x+6,chars)
      if(i%8<5)line(x+6+min(width,chars)+1,2,x+6+min(width,chars)+1,8)
      for(let j=0;j<19;j++){
        const k=(i+26-j)%26
        if(k<8)line(x+j*2,10,x+j*2+Number(k<3),10)
      }
    },26,6)
    scene('chip','Mikrochip',(i,t)=>{
      box(cx-5,1,cx+4,9);box(cx-3,3,cx+2,7)
      for(const s of [-1,1]){
        for(let j=0;j<4;j++){
          const x=cx+(s>0?4:-5),y=2+j*2
          line(x,y,x+s*3,y)
          const k=(i+j*6)%24
          for(let d=0;d<3;d++)dot(x+s*(4+((k+d)%12)),y+round(sin(t+j)))
        }
        for(let k=-3;k<=3;k+=2)dot(cx+k,cy+s*5)
      }
      dot(cx-1+cos(t),cy+sin(t))
    })
    scene('mail','Posteingang',(i,t)=>{
      const x=cx-8, y=round(2+sin(t)), flap=round(3*cos(t))
      box(x,y,x+15,y+7)
      line(x,y,x+7,y+flap);line(x+15,y,x+8,y+flap)
      line(x,y+7,x+5,y+4);line(x+15,y+7,x+10,y+4)
      if(flap<0)stamp(cx-2,y-2,'.#.#./#####/.###./..#')
      for(let j=0;j<4;j++){
        const d=(i+j*6)%24
        dot(x-2-d*.55,2+j*2)
        dot(x-3-d*.55,2+j*2)
      }
      spark(w-6,cy,1+round(1-cos(t)))
    })
    scene('cursor','Doppelklick',(i,t)=>{
      const x=cx-8+round(6*cos(t)),y=round(2+1.6*sin(t))
      stamp(x,y,'#/##/###/####/#####/##.#/#...#')
      if(i>7&&i<20){
        const d=1+(i-8)%6
        for(let j=0;j<=5;j++)dot(x+d*cos(j*PI/4+2.7),y+d*sin(j*PI/4+2.7))
      }
      const pressed=i===8||i===9||i===14||i===15
      box(cx+4,1,cx+18,9)
      for(let y=2;y<=8;y++)for(let x=cx+5;x<cx+18;x++)
        if(pressed!==((x===cx+8&&y===5)||(x===cx+9&&y===6)||(x===cx+10&&y===7)||(x>=cx+11&&x<=cx+14&&x+y===cx+17)))dot(x,y)
    },24,6)
    scene('ping','Netzwerk-Ping',i=>{
      for(const x of [1,w-11]){
        box(x,1,x+9,7);line(x+4,8,x+4,9);line(x+2,9,x+7,9)
        const ok=(x===1?i:i+12)%24<5
        if(ok)stamp(x+2,3,'#...#/.#.#/..#')
        else line(x+2,3,x+4,3)
      }
      for(let x=12;x<w-12;x+=3)dot(x,5)
      const x=12+(w-27)*(1-abs(i-12)/12)
      stamp(round(x),4,'###/#.#/###')
    })
    scene('binary','Bitstrom',i=>{
      // Stagger the falling bits so a pair of waves crosses the display
      // without every column switching simultaneously.
      for(let j=0;j<w/4;j++){
        const k=(i+24-j*2)%24,shift=min(6,max(0,k%12-3))
        const digit=(floor(k/12)+Number('101100010110'[j]))%2
        for(let row=-1;row<=1;row++)
          stamp(j*4,row*6+shift,bits[row?1-digit:digit])
      }
    },24,6)
    scene('robot','Bot im Chat',(i,t)=>{
      const x=cx-17,y=1+round(sin(t))
      box(x,y+2,x+14,y+8);dot(x+7,y);dot(x+7,y+1)
      for(const j of [3,10]){
        line(x+j,y+4,x+j+1,y+4)
        if(i<17||i>19)line(x+j,y+5,x+j+1,y+5)
      }
      line(x+5,y+7,x+9,y+7)
      for(const j of [-1,15])line(x+j,y+4,x+j,y+6)
      const p=cx+2
      box(p,1,p+16,8);line(p+5,8,p+3,10)
      for(let j=0;j<3;j++)stamp(p+3+j*4,4+round(sin(t*2-j*1.6)),'##/##')
    })
    scene('bug','Krabbelbug',(i,t)=>{
      const x=cx-4+round(3*sin(t)),y=1+round(sin(2*t))
      stamp(x,y,'#.....#/.#####/..###/.#####/###.###/###.###/###.###/.#####/..###')
      for(const s of [-1,1]){
        for(let j=0;j<3;j++)line(x+3+s*3,y+3+j*2,x+3+s*6,y+3+j*2+round(sin(t*3+j+s)))
        const a=cx+s*17+2*cos(t)
        line(a,2,a-s*3,5);line(a-s*3,5,a,8)
      }
    })
    scene('update','Download',i=>{
      const x=cx-17,p=min(1,i/18)
      box(x,6,x+34,10)
      // Empty the buffer from the left as each block is saved.
      for(let j=1;j<=33*p;j++)if(j%4&&j>max(0,i-20)*5.5)line(x+j,7,x+j,9)
      for(let j=0;j<4;j++)dot(cx,((j+i)%6)-1)
      line(cx-3,2,cx,4);line(cx+3,2,cx,4)
      if(i>17)for(const d of [-1,1])spark(cx+d*(9+i-18),2,[1,2,3,3,3,2,2,1][i-18])
    },26,6)
    scene('wifi','WLAN-Suche',(i,t)=>{
      const strength=round(4.5-4.5*cos(t))
      for(let j=0;j<4;j++){
        const x=2+j*3
        const height=min(1+2*j,max(0,strength-j+1))
        for(let k=0;k<2;k++)line(x+k,9,x+k,9-height)
      }
      for(let r=3;r<=9;r+=3){
        const span=round(r*min(1,max(0,(strength-r+3)/3)))
        if(span)for(let x=-span;x<=span;x++)dot(cx+2+x,9-r+round(.45*x*x/r))
      }
      stamp(cx+1,8,'.#./###/.#.')
      for(let j=0;j<3;j++)spark(w-9+3*j,6-j*2+sin(t*2+j),1+Number(strength>j*3+2))
    },24,6)
    scene('save','Diskette',(i,t)=>{
      const x=cx-6
      stamp(x,0,'####....###/####..#.####/####..#.####/####....####/############/##........##/##.######.##/##........##/##.######.##/##........##/############')
      for(const s of [-1,1]){
        const d=(i%12)
        for(let j=0;j<3;j++)for(const q of [-1,1])dot(cx+s*(18-d+j),5+q*j)
        if(d>8)spark(cx+s*12,2+round(2*sin(t)),2)
      }
    })
    scene('offline','Offline',(i,t)=>{
      const x=cx-17+round(3*cos(t)),y=cy
      for(const s of [-1,1]){
        const u=s===-1?x+7:w-1-x-7
        const end=s===-1?0:w-1
        for(let j=0;j<=abs(u-end);j++)dot(end-s*j,y+sin(t*2-j*.7)*sin(PI*j/abs(u-end))*2)
        for(let j=0;j<5;j++)line(u-s*j,y-2,u-s*j,y+2)
        for(const d of [-1,1])line(u,y+d,u+s*3,y+d)
      }
      if(i>6&&i<18)stamp(cx-2,1,'...##/..##/.##/####/...#/..#/.#/#')
      else {dot(cx,4);dot(cx,6)}
    })
    scene('error','404',(i,t)=>{
      text('404',cx-8,99,0,'tall')
      for(const s of [-1,1]){
        const x=cx+s*(15+round(1.6*sin(t))),y=round(1+cos(2*t))
        line(x-4,y+7,x,y);line(x+4,y+7,x,y);line(x-4,y+7,x+4,y+7)
        if(i%12<9){line(x,y+2,x,y+4);dot(x,y+6)}
      }
    },24,6)
    scene('sync','Cloud-Sync',(i,t)=>{
      const x=cx-8
      stamp(x,0,'......####/....##....##/...#........#/.##..........##/#..............#/#..............#/.##..........##/...##......##')
      for(const [a,s] of [[cx-2,-1],[cx+2,1]]){
        const y=round(7+s*1.6*sin(t))
        line(a,y-2*s,a,y+2*s);line(a-2,y,a,y+2*s);line(a+2,y,a,y+2*s)
      }
      for(const s of [-1,1]){
        const u=(i+12*s+12)%24/24
        for(let j=0;j<5;j++)dot(cx+s*(11+j*2),4+1.6*sin(t*2+j*s))
        spark(cx+s*(11+9*u),4+1.6*sin(t*2+4.5*u*s),2)
      }
    })
    scene('connect','Verbindung',(i,t)=>{
      const pts=Array.from({length:6},(_,j)=>[2+j*(w-5)/5,5+3*sin(t+j*2.7)])
      for(let j=0;j<5;j++)line(...pts[j],...pts[j+1])
      for(const [j,[x,y]] of pts.entries()){
        const a=(i+j*4)%24
        spark(x,y,a<4?3:2)
        if(a>=4)dot(x,y,0)
      }
    })
    scene('exit','Log-out',i=>{
      const x=cx-13
      box(x,0,x+10,10)
      line(x+1,1,x+1,9)
      const end=cx+7+round(5*sin(i*PI/12))
      line(x+6,5,end,5)
      for(const s of [-1,1])line(end-4,5+s*4,end,5)
      for(let j=0;j<3;j++)dot(w-4,(i+4*j)%12)
    })
  }
})()
