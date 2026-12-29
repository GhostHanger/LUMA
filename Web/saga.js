// Four consecutive shots for the two badge sizes. Draw in LED coordinates.
// The boat and the serpent share a timeline across the middle edit.
(() => {
  const {round, sin, cos, PI, min, max, abs} = Math
  const clamp = t => min(1, max(0, t))
  const ease = t => {
    const u=clamp(t)
    return u*u*(3-2*u)
  }
  const mod = (x,n) => ((x%n)+n)%n

  globalThis.serpentStory = (w,h) => {
    const scenes = []
    const extra = h-11
    let bits
    function shot(id,name,speed,count,draw) {
      const frames = Array.from({length:count}, (_,i) => {
        bits = new Uint8Array(w*h)
        draw(i)
        return bits.join('')
      })
      scenes.push({id:'saga-'+id, name, frames, speed, category:'Fantasy'})
    }
    function dot(x,y,v=1) {
      x=round(x); y=round(y)
      if (x>=0 && x<w && y>=0 && y<h) bits[y*w+x]=v
    }
    function line(x1,y1,x2,y2,v=1) {
      const n = max(1,abs(round(x2)-round(x1)),abs(round(y2)-round(y1)))
      for(let j=0;j<=n;j++) dot(x1+(x2-x1)*j/n, y1+(y2-y1)*j/n, v)
    }
    function stamp(x,y,rows) {
      rows.forEach((row,j)=>{
        for(let i=0;i<row.length;i++) if(row[i]!==' ')dot(x+i,y+j,row[i]==='#'?1:0)
      })
    }
    function glint(x,y,r) {
      if(r<0)return
      line(x-r,y,x+r,y); line(x,y-r,x,y+r)
    }
    // Cut a one-LED outline into the scenery behind a moving foreground subject.
    function foreground(paint,limit=h) {
      const back=bits
      bits=new Uint8Array(w*h)
      paint()
      const front=bits
      bits=back
      front.forEach((v,k)=>{
        if(!v)return
        const row=Math.floor(k/w)
        for(let y=row-1;y<=min(row+1,limit-1);y++)for(let x=-1;x<=1;x++)dot(k%w+x,y,0)
      })
      front.forEach((v,k)=>{if(v)bits[k]=1})
    }
    function castle(x,i) {
      const y=h-1
      // Twin spires with window slits, a crenellated keep and a moving banner.
      for(const dx of [-6,6]){
        stamp(x+dx-2,y-9,[
          '  #  ',' ### ','#####',' #.# ',' ### ',' #.# ',' ### ',' #.# ',' ### ','#####'
        ])
      }
      line(x,y-10,x,y-7)
      stamp(x+1,y-10,i%6<3?['### ','##  ']:['##  ',' ###'])
      stamp(x-4,y-7,[
        '# # # # #','#########','#..###..#','#########',
        '###...###','#.......#','##.....##','##.....##'
      ])
      // The portcullis lifts as the traveller approaches.
      const rise=round(4*ease((i-12)/7))
      if(rise<4) for(const dx of [-1,1])line(x+dx,y-3,x+dx,y-rise)
      if(rise<3)line(x-2,y-2-rise,x+2,y-2-rise)
    }
    function blade(x,y,angle,length) {
      const u=cos(angle),v=sin(angle)
      line(x,y,x+length*u,y+length*v)
      dot(x+u-v,y+v+u); dot(x+u+v,y+v-u)
    }
    function warrior(x,feet,i,{walk=false,angle=-1.05,reach=5,jump=false}={}) {
      // The two horns, eye slit and windblown cloak persist across the cuts.
      const stride=walk?i%6:0
      const lift=walk && (stride===2 || stride===5) ? 1:0
      const hip=feet-(jump?1:2)-lift
      stamp(x-2,hip-5,['#   #',' ### ',' ##. ',' ### ','#### ',' ### '])
      const gust=round(sin(i*1.35))
      line(x-2,hip-1,x-(walk||jump?5:3),hip+gust)
      if(walk||jump)line(x-1,hip,x-4,hip+1+gust)
      if(jump){
        line(x-1,hip,x-3,feet-1);line(x,hip,x+2,feet-1)
      } else {
        const step=walk?[2,1,0,2,1,0][stride]:1
        line(x-1,hip,x-step,feet-(walk&&stride===4?1:0))
        line(x,hip,x+step,feet-(walk&&stride===1?1:0))
        if(!walk){dot(x-2,feet);dot(x+2,feet)}
      }
      const wrist=hip-1+(angle>0?1:0)
      line(x+1,hip-1,x+3,wrist)
      blade(x+3,wrist,angle,reach)
    }

    shot('schloss','Der Weg zum Schloss',6,30,i=>{
      const gate=w-10
      const x=round(5+(gate-5)*min(1,i/25))
      const y=h-2
      stamp(1,0,[' ##','#  ','#  ',' ##'])
      for(const [sx,sy,offset] of [[1,2,2],[15,1,0],[21,3,7],[24,0,3]]){
        if(abs(x-sx)>5)glint(sx,sy,[0,0,1,0,0,0,-1,-1][(i+offset)%8])
      }
      for(let j=0;j<gate-8;j++)if(mod(j,9)<7)dot(j,y+1)
      castle(gate,i)
      if(i<28){
        // A receding silhouette passes through the arch.
        if(i<19)foreground(()=>warrior(x,y,i,{walk:true,angle:-.99+.12*sin(i)}),y+1)
        else foreground(()=>{
          const small=i>=24
          stamp(x-(small?1:2),y-(small?3:5),small?
            [' # ','###',' # ','# #']:['#  #',' ## ',' #  ','####',' ## ','#  #'])
        },y+1)
      } else glint(gate,y-1,29-i)
    })

    function sea(t,stern){
      for(let x=0;x<w;x++){
        const phase=(x+t)*PI/5
        if(cos(phase)>.25)dot(x,h-1)
        if((x<stern-2||x>stern+18)&&cos(phase)<-.6)dot(x,h-2)
      }
    }
    function longship(x,y,t){
      // Pennant, mast and a triangular sail that catches the wind.
      const wind=round(sin(t*.58)*.6)
      line(x+5,y-7,x+5,y)
      line(x+5,y-7,x+2,y-7)
      dot(x+1,y-7+(wind>0?1:0))
      for(let j=1;j<=4;j++)line(x+4-j-(j>=3?wind:0),y-6+j,x+3,y-6+j)
      stamp(x-2,y-1,[
        '#                   #',
        ' ################### ',
        '  ###.###.###.###.   '
      ])
    }
    function spray(x,t,scale=1){
      for(const side of [-1,1])for(let n=0;n<3;n++){
        const age=(t-n)/8
        if(age>=0&&age<1)dot(x+side*age*(8-n*2),h-2-(4-n)*scale*4*age*(1-age))
      }
    }
    function serpent(x,y,t,dead) {
      // A sinuous neck rises from a pair of receding coils.
      for(let j=3;j<=9;j++){
        const a=x+6+round(1.85*cos(.92*(j-3)+.45*sin(t*.4)))
        if(y+j<h-1)line(a-1,y+j,a+1,y+j)
      }
      const open=!dead && t%12>=2
      stamp(x,y,[
        '  #####  ',
        '###..### ',
        '#########',
        open?' #....## ':'....#### ',
        open?'.....##  ':' ######  ',
        open?' #####   ':'         '
      ])
      if(open&&t%12>=6){
        line(x-1,y+4,x+2,y+4); dot(x-2,y+3); dot(x-2,y+5)
      }
      if(dead)stamp(x+3,y,['.#.','#.#','.#.'])
    }
    function atSea(t) {
      const attack=t-27
      const x=round(6*ease(t/16))-3
      const bob=sin(t*.57)>.56?1:0
      const y=7+extra+bob
      const surface=h-2
      sea(t,x)
      if(t<13) {
        const wing=round(sin(t*.96))
        const gx=w-6-1.6*t
        line(gx-2,2+wing,gx,2);line(gx,2,gx+2,2+wing)
      }
      for(let j=0;j<2;j++){
        const ax=w-6+j*7+sin(t*.35+j)
        const height=(3-j)*ease((t-6-j*2)/7)*(1-ease((attack-16-j*3)/8))
        if(height>0)for(let k=-4;k<=4;k++){
          const ay=surface-round(height*(1-(k/4)**2))
          dot(ax+k,ay);if(abs(k)<3)dot(ax+k,ay+1)
        }
      }
      const lunge=ease((attack-1)/5)*(1-ease((attack-6)/5))
      const fall=ease((attack-16)/8)
      const headX=round(w-19-4*lunge+3*fall+sin(t*.4))
      const headY=round(surface+1-9*ease((t-12)/9)+.62*sin(t*.58)+10*fall)
      if(t>=13&&attack<25)serpent(headX,headY,t,attack>=13)
      spray(w-15,t-13)
      longship(x,y,t)
      // Brace for the lunge, leap from the prow, strike and land.
      const leap=clamp((attack-5)/13)
      const jump=sin(PI*leap)
      const hx=x+12+round(jump*(w-40))+round(2*leap)
      const hy=y-round(jump)
      const swing=ease((attack-9)/4)
      let angle=-.95+.13*sin(t*.71)
      if(attack>=3)angle=-.95-.68*ease((attack-3)/5)+2.05*swing-1.08*ease((attack-15)/4)-.88*ease((attack-24)/4)
      foreground(()=>warrior(hx,hy,t,{jump:jump>.25,angle,reach:attack>=7&&attack<=15?7:5}),y)
      if(attack>=11&&attack<=15){
        const radius=[1,3,4,3,1][attack-11]
        const a=w-18,b=4+extra
        for(let j=-radius;j<=radius;j++)line(a-radius,b+j,a+radius,b+j,0)
        glint(a,b,radius)
        for(const s of [-1,1])for(const q of [-1,1])dot(a+s*(radius-1),b+q*(radius-1))
      }
      spray(w-13,attack-20,1.4)
      if(attack>=28){
        glint(hx+3,1+extra,[0,1,0,-1,-1,0,1,0][attack-28]??-1)
        glint(w-10,4,[-1,0,0,1,0,-1,-1,-1][attack-28]??-1)
      }
    }
    shot('see','Die Seeschlange taucht auf',6,27,atSea)
    shot('sieg','Der Schwertstreich',6,36,i=>atSea(27+i))

    // Two five-row lines fit even the smaller panel. Hold the full title
    // while the decorations grow on either side of the first line.
    function caption(text,x,y){
      const {pixels,width}=ledText({text,font:'tiny',spacing:1},h)
      pixels.forEach((v,n)=>{
        if(v)dot(x+n%width,y+Math.floor(n/width)-3)
      })
    }
    shot('name','Sieg auf See',3,19,i=>{
      const dx=(w-44)/2
      const center=27+dx
      stamp(dx,extra,[
        '        # ',
        ' #   #  # ',
        ' #####  # ',
        ' #.#.#  # ',
        '  ###  ###',
        '######  # ',
        '#...##### ',
        '#.#.# # # ',
        '#...###   ',
        ' ###  #   ',
        ' ##   ##  '
      ])
      if(i%8===1||i%8===2)glint(dx+8,1+extra,1)
      caption('SIEG',center-7,0)
      if(i>1)caption('AUF SEE'.slice(0,i-1),center-13,h-5)
      const length=min(6,i-7)
      if(length>0)for(const side of [-1,1]){
        line(center+10*side,2,center+(9+length)*side,2)
        if(length===6)glint(center+13*side,2,1)
      }
    })
    return scenes
  }
})()
