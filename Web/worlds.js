// Small, original scenes for both 44 × 11 and 48 × 12 panels.
(() => {
  const {sin, cos, PI, round, floor, abs, sqrt} = Math
  const tau = 2 * PI
  const wrap = (x, period) => (x % period + period) % period
  globalThis.drawWorlds = kit => {
    const {w,h,cx,cy,loop,dot,line,sprite,spark} = kit
    const space = (...args) => loop(...args, 'Weltraum')
    const trip = (...args) => loop(...args, 'Unterwegs')
    const bottom = h - 1
    function stars(t) {
      for (const [x,y,a] of [[3,2,0],[9,7,2],[w-10,2,4],[w-4,8,1]]) {
        const s = cos(2*t + a)
        spark(x, y, s > .82 ? 2 : s < -.91 ? 0 : 1)
      }
      dot(1,8); dot(10,1); dot(w-11,9); dot(w-3,3)
    }
    function circle(x,y,r) {
      for (let j = 0; j < 32; j++) dot(x + r*cos(tau*j/32), y + r*sin(tau*j/32))
    }
    function cloud(x,y) {
      const px=wrap(round(x),w)
      for (const a of [px, px-w]) sprite(a,y,['..###..','.#####.','#######'])
    }
    function air(i) {
      // The sky makes exactly one circuit in w/2 frames, including objects split at the seam.
      cloud(6-i*2,0); cloud(cx+7-i*2,h-3)
    }

    space('hyperraum', 'Hyperraum', 8, 24, (i,t) => {
      // Accelerate the streaks outwards in perspective. Mask the view behind the canopy.
      const horizon=cy-1
      for (let j=0; j<22; j++) {
        const a=tau*j/22
        const age=((i+j*7+floor(j/4)*3)%12)/12
        const dx=cx*cos(a), dy=(h*.54)*sin(a)
        const r=.1+age*age, tail=.1+age*age*.54
        line(cx+tail*dx,horizon+tail*dy,cx+r*dx,horizon+r*dy)
      }
      for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
        const d=Math.min(x,w-1-x)
        if (d<abs(6-y)+3 || y>=h-3 || abs(x-cx)<4 && abs(y-horizon)<2) dot(x,y,0)
      }
      for (const d of [-1,1]) {
        const edge=d===-1?0:w-1
        line(edge-d*7,0,edge,7)
        line(edge,h-4,edge-d*8,bottom)
        for(let j=0; j<3; j++) if((i>>2)%3!==j) dot(cx+d*(11+j*2),bottom)
        line(cx+d*4,h-3,cx+d*6,bottom)
        dot(cx+d*2,horizon)
      }
      line(cx-4,h-3,cx+4,h-3)
      dot(cx+round(2*cos(t)),bottom)
      dot(cx,horizon-1); dot(cx,horizon+1)
    })

    space('ringplanet', 'Ringplanet', 7, 24, (_,t) => {
      stars(t)
      for (let x=-5;x<=5;x++) for (let y=-5;y<=5;y++) {
        const radius=x*x+y*y
        if(radius<=27 && (radius>=19 || (x<2 && y!==-3))) dot(cx+x,cy+y)
      }
      // Draw the far and near halves of the ring on opposite sides of the planet.
      for(let x=-13;x<=13;x++){
        const span=2.1*sqrt(1-(x/13)**2)
        const y=cy-x*.23
        if(abs(x)>=6) dot(cx+x,y-span)
        dot(cx+x,y+span-1,0); dot(cx+x,y+span)
      }
      const x=cx+round(16*cos(t)), y=cy+round(3*sin(t))
      if (sin(t)>0||abs(cx-x)>7) {
        for(let a=-1;a<=2;a++) for(let b=-1;b<=2;b++) dot(x+a,y+b,0)
        sprite(x,y,['##','##'])
      }
    })

    space('ufo', 'UFO-Sichtung', 7, 24, (i,t) => {
      const x=cx+round(4*sin(t)), y=cos(t*2)>.1?0:1
      sprite(x-8,y,[
        '......#####......',
        '.....#...###.....',
        '...###########...',
        '.###############.',
        '#################',
        '...###########...'
      ])
      for(let j=0;j<4;j++) dot(x-6+j*4+floor(i/2)%3,y+4,0)
      const reach=h-1-(y+6)
      for (const d of [-1,1]) {
        line(x+d*2,y+6,x+d*6,bottom)
        for(const z of [0,4]) {
          const k=(i+z)%8
          if(k<reach) dot(x+d,y+6+reach-k)
        }
        const b=d===-1?5:w-6
        spark(b,2,cos(t*2+d)>.45?2:1)
        line(b-2,bottom,b,h-3); line(b,h-3,b+2,bottom)
      }
      dot(10,5); dot(w-9,3)
    })

    space('astronaut', 'Astronaut', 7, 24, (i,t) => {
      const x=cx-3+round(2*cos(t)),y=round(.5+.5*sin(t+.6))
      for(let j=0;j<x-1;j++){
        const p=j/(x-2)
        dot(j,y+5+round((3.5*sin(p*6+t)-2)*(1-p)))
      }
      sprite(x-2,y,[
        '....####...',
        '...######..',
        '..##....##.',
        '..##....##.',
        '...######..',
        '.#########.',
        '.###..###..',
        '...######..',
        '...##..##..',
        '..###..###.'
      ])
      dot(x+(i>10&&i<14?4:2),y+2)
      line(x+6,y+5,x+9,y+6)
      const ax=x+10+round(2*sin(3*t))
      line(x+9,y+6,ax,y+3); dot(ax+1,y+3)
      spark(5,8,cos(2*t)>.6?2:1)
      spark(w-5,2,sin(2*t)>.2?2:1)
      dot(w-8,8); dot(10,0)
    })

    space('mondphasen', 'Mondphasen', 6, 24, (_,t) => {
      stars(t)
      const a=t+PI*.45
      const dir=sin(a)<0?-1:1
      for(let y=-5;y<=5;y++) {
        const r=sqrt(27-y*y)
        for(let x=-floor(r);x<=floor(r);x++) {
          const edge=abs(x)===floor(r)||abs(y)===5
          if (dir*x>=r*cos(a) || edge && x*y%2===0) dot(cx+x,cy+y)
        }
      }
      for(const [x,y] of [[-2,-1],[-1,-1],[2,2],[3,3],[2,-3]]) dot(cx+x,cy+y,0)
    })

    space('satellit', 'Funksatellit', 7, 24, (i,t) => {
      const x=cx-6, y=cy
      const half=round(2.2+1.1*cos(t))
      for(const d of [-1,1]) {
        const a=x+d*5
        line(x+d*2,y,a,y)
        for(let u=0;u<=8;u++)for(let v=-half;v<=half;v++){
          if(abs(v)===half||v===0||!(u%4))dot(a+d*u,y+v)
        }
      }
      sprite(x-2,y-3,['.###.','#####','#...#','#####','#####','.###.'])
      line(x,y+3,x,y+4); dot(x+1,y+4)
      for(let k=0;k<3;k++){
        if(k>floor((i%8)/2))continue
        const b=w-9+k*3
        line(b,cy-k-1,b+1,cy-k); line(b+1,cy-k,b+1,cy+k); dot(b,cy+k+1)
      }
      for(const [u,v] of [[1,1],[cx+7,0],[6,bottom],[w-8,bottom-1]])
        dot(wrap(u-round(i*w/24),w),v)
      dot(x-2+floor(i/3)%5,y-1)
    })

    space('sonnensystem', 'Umlaufbahnen', 7, 28, (i,t) => {
      for (let j=0;j<24;j++) {
        const a=tau*j/24
        dot(cx+19*cos(a),cy+4*sin(a))
      }
      sprite(cx-3,cy-3,['..###..','.#####.','#######','#######','#######','.#####.','..###..'])
      for(let j=0;j<8;j++){
        const a=j*PI/4+PI*(i%7)/28
        dot(cx+5*cos(a),cy+5*sin(a))
      }
      for(const [r,a] of [[19,t+.25],[11,2*t+2.7]]) {
        const x=cx+round(r*cos(a)), y=cy+round(4*sin(a))
        if (abs(cx-x)<=4&&sin(a)<0) continue
        for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++)dot(x+u,y+v,abs(u)+abs(v)<=1?1:0)
      }
    })

    space('sternwarte', 'Sternwarte', 7, 24, (i,t) => {
      const x=6
      sprite(x-4,h-7,['...###...','.#######.','#########','#########','###...###','###...###','###...###'])
      const rise=round(2+2*sin(t-.7)),tip=x+9-round(rise*.7)
      line(x+1,h-6,tip,h-6-rise)
      line(x+2,h-5,tip+1,h-5-rise)
      line(x+1,h-5,tip,h-5-rise)
      line(tip,h-7-rise,tip+1,h-4-rise)
      line(0,bottom,cx,bottom)
      for(let j=0;j<3;j++){
        const a=w-5-j*7,b=bottom-(j===1?4:2)
        line(a-4,bottom,a,b); line(a,b,a+4,bottom)
      }
      for(const [a,b] of [[cx,5],[cx+6,2],[4,1],[w-3,5],[cx-4,1]])dot(a,b)
      const age=i-4
      if(age>=0){
        const a=cx-6+age*2, b=cy+1-floor(age/3)
        if(age<15)spark(a,b,age%4===0?2:1)
        if(age>=2 && age<=17)line(a-2,b+1,Math.max(a-9,cx-7),b+3)
      } else spark(cx-6,cy+1,cos(5*t)>0?2:1)
    })

    space('mondlandung', 'Mondlandung', 7, 24, (i,t) => {
      const landing=floor(1.7*(1+sin(t-.85)))
      const y=h-11+landing
      sprite(cx-5,y,[
        '...#####...',
        '..##...##..',
        '..#######..',
        '.#########.',
        '..#..#..#..',
        '.#..###..#.',
        '###.....###'
      ])
      if(landing<3) {
        line(cx,y+6,cx,bottom-(i%2))
        if(i%2===0){dot(cx+1,y+7);dot(cx-1,y+7)}
      }
      for(const d of [-1,1]) {
        const k=(i+4)%8
        if(landing>=1)line(cx+d*(6+k),bottom-1,cx+d*(8+k),bottom-1-(k%2))
      }
      line(0,bottom,w-1,bottom)
      line(4,bottom,4,h-6); sprite(4,h-6,['######','####..'])
      spark(w-9,2,cos(2*t)>.2?2:1)
      dot(10,2);dot(w-4,5)
    })

    space('schwarzes-loch', 'Schwarzes Loch', 8, 24, (_,t) => {
      // Tilted accretion disc, bright photon ring and a few small infalling particles.
      for(let j=0;j<84;j++) {
        const a=tau*j/84
        if(j%14<3)continue
        const x=18*cos(a+t), y=1.5*sin(a+t)-.11*x
        if(abs(x)>5)dot(cx+x,cy+y)
        else if(sin(a+t)>0)dot(cx+x,cy+1)
      }
      for (let j=0;j<48;j++) {
        const a=tau*j/48
        if(j>=5&&j<19&&j%4===0)continue
        dot(cx+5*cos(a),cy+4.8*sin(a))
        if (sin(a)<-.2)dot(cx+6*cos(a),cy+4.7*sin(a))
      }
      for(let j=0;j<5;j++) {
        const p=wrap(t/tau+j/5,1), x=(cx-13*p)*cos(3*PI*p)
        const y=4*sin(3*PI*p)-.09*x
        if(abs(x)>7)dot(cx+x,cy+y)
      }
    })
    trip('sportwagen', 'Sportwagen', 8, 24, (i,t) => {
      const x=cx-13+round(2*sin(t)), y=h-10
      sprite(x,y,[
        '.........########..........',
        '.......###..#....##........',
        '###..###....#......##......',
        '.#######################...',
        '##########################.',
        '###.....##########.....#..#',
        '.##.###.##########.###.####',
        '...##.##..........##.##....',
        '....###............###.....'
      ])
      for(const u of [5,20]) dot(x+u+(i%3)-1,y+8,0)
      for(const a of [1,3,5]) {
        const b=x-2-(i*2+a*3)%8
        line(b-4,y+a,b,y+a)
      }
      for(let j=0;j<w;j++)if((j+i*3)%12<6)dot(j,bottom)
      line(x+27,y+5,w-1,y+4); line(x+28,y+5,w-1,y+6)
    })

    trip('dampflok', 'Dampflok', 7, 24, (i,t) => {
      const x=cx-13, y=h-9
      sprite(x,y,[
        '#########.........#####...',
        '.#######...........###....',
        '.##...##....###....###....',
        '.##...##################..',
        '.#######################..',
        '#########################.',
        '.##.....####.....###...###'
      ])
      for(const u of [4,14,21]){
        const a=x+u
        for(let v=-3;v<=3;v++) {
          dot(a+v,y+5,0)
          dot(a+v,y+6,0)
        }
        sprite(a-2,y+5,['.###.','#...#','.###.'])
        dot(a+cos(3*t),y+6)
      }
      const rod=round(sin(3*t))
      line(x+7, y+6+rod, x+11, y+6+rod)
      for(let j=0;j<4;j++) {
        const k=(i+j*6)%24,a=x+21-k,b=y-1-Math.min(1,floor(k/5))
        if(k<21)line(a-1,b,a+1,b)
        if(k>2&&k<12)dot(a-1,b-1)
      }
      for(let j=0;j<w;j++) if((i+j)%4<2)dot(j,bottom)
      line(x-2,y+5,0,y+5)
      sprite(0,y+1,['#####','....#','....#','#####','#####','.##..'])
    })

    trip('kickflip', 'Kickflip', 8, 24, (i,t) => {
      const x=cx+round(3*sin(t)), air=Math.max(0, -cos(t))
      const y=h-10-round(air)
      const spread=round(2*air)
      sprite(x,y,['..##','..##','.##.','##..','##..'])
      line(x+2,y+2,x+4,y+3-spread)
      line(x+1,y+2,x-3,y+3-spread)
      line(x,y+4,x-2,y+5)
      line(x-2,y+5,x-2-spread,y+6-round(air))
      line(x+1,y+4,x+3,y+5)
      line(x+3,y+5,x+2+spread,y+6-round(air))
      const deck=y+7, lean=round(sin(2*t)*air)
      line(x-5,deck+lean,x+5,deck-lean)
      dot(x-6,deck-1+lean); dot(x+6,deck-1-lean)
      const flip=air>.6?-1:1
      dot(x-3,deck+flip+lean); dot(x+3,deck+flip-lean)
      for(let j=0;j<w;j++) if((j+2*i)%8!==0)dot(j,bottom)
      for(const d of [-1,1]){
        const a=x+d*(9+floor(i/2)%4)
        line(a,y+6,a+d*2,y+6)
        if(air>0)spark(a,y+2,air>.6?2:1)
      }
    })

    trip('ballon', 'Ballonfahrt', 7, w/2, (i,t) => {
      const x=cx-5+round(2*sin(t)), y=cos(t)>0?0:1
      air(i)
      for(let u=-1;u<=11;u++)for(let v=0;v<h;v++)dot(x+u,v,0)
      sprite(x,y,[
        '...#####...',
        '..##.#.##..',
        '.##.###.##.',
        '###.###.###',
        '.##.###.##.',
        '..##.#.##..',
        '...#####...',
        '....#.#....',
        '....###....',
        '....###....'
      ])
      for(let j=0;j<2;j++){
        const a=wrap(i+j*cx+1,w), b=cy-1+round(sin(t*3))
        if(abs(a+1-x-5)>8){
          dot(a,b); dot(wrap(a+1,w),b+1); dot(wrap(a+2,w),b)
        }
      }
    })

    trip('piratenschiff', 'Piratenschiff', 7, 24, (i,t) => {
      const x=cx-11+round(sin(t)), y=h-11+round(.5+.5*cos(t))
      sprite(x,y,[
        '..........#.............',
        '..........#..#..........',
        '...##.##########........',
        '...##..#..#..##.##......',
        '..###.###.#.###.###.....',
        '.####.#########.####....',
        '...#......#......#....##',
        '#######################.',
        '.###.###.###.###.####...',
        '...###############......'
      ])
      line(x+5,y+round((1+sin(3*t))/2),x+10,y)
      for(let j=0;j<w;j++)if((i+j)%6<4)dot(j,bottom-((i+j)%6===1?1:0))
      for(const d of [-1,1]) {
        const b=cx+17*d+round(1.6*sin(t+d)), k=cy-3+round(cos(t+d))
        dot(b,k); dot(b+1,k+1); dot(b+2,k)
      }
    })

    trip('helikopter', 'Helikopter', 8, 24, (i,t) => {
      const x=cx-6+round(3*sin(t)), y=cos(2*t)>.1?1:0
      sprite(x,y,[
        '...............',
        '......##.......',
        '...########....',
        '..#######.##...',
        '.########..##..',
        '#########...##.',
        '.##############',
        '...##########..',
        '....#.....#....',
        '..###########..'
      ])
      const r=round(7+5*cos(6*t))
      line(x+6-r,y,x+7+r,y)
      line(x-12,y+4,x+2,y+6); line(x-10,y+5,x+2,y+6)
      const a=PI*i/4,b=x-12,c=y+4
      line(b-2*cos(a),c-2*sin(a),b+2*cos(a),c+2*sin(a))
      for(let j=0;j<w;j++) if((j+2*i)%12<5&&abs(j-x-6)>8)dot(j,bottom)
    })

    trip('flugzeug', 'Höhenflug', 8, w/2, (i,t) => {
      air(i)
      const x=cx-13+round(sin(t)),y=cy-5+round(.5+.5*cos(t))
      for(let u=-1;u<=27;u++)for(let v=-1;v<11;v++)if(
        v>=3&&v<=7 || u>=6&&u<17 || u<=4&&v<5
      )dot(x+u,y+v,0)
      sprite(x,y,[
        '.........###...............',
        '##........###..............',
        '###........###.............',
        '.###........###............',
        '.########################..',
        '###.##.#.#.#.#.#.#.#.##..##',
        '.##########################',
        '..........#####............',
        '.........####..............',
        '.......####................'
      ])
      line(x-1,y+5,x-5,y+5); line(x-4,y+6,x-9,y+6)
    })

    trip('uboot', 'Tauchgang', 7, 24, (i,t) => {
      const x=cx-11+round(2*sin(t)), y=h-10+round(.5+.5*cos(t))
      sprite(x,y,[
        '...........###.........',
        '...........#...........',
        '.........#####.........',
        '.....##############....',
        '#..##################..',
        '.#####..###..###..####.',
        '.#####..###..###..####.',
        '#..##################..',
        '.....##############....'
      ])
      for(let j=0;j<3;j++){
        const k=(i+j*8)%24
        const a=x-3-floor(k*.65), b=y+6-floor(k*.42)+round(sin(t+j))
        if(k<8)dot(a,b)
        else sprite(a-1,b-1,['.#.','#.#','.#.'])
      }
      const r=round(1.5+cos(4*t))
      line(x-2,y+5-r,x-2,y+6+r)
      for(const dx of [0,4]) {
        const a=w-7+dx
        for(let j=0;j<4+(dx?2:0);j++)dot(a+sin(j*.8+2*t),bottom-j)
      }
    })

    trip('radtour', 'Radtour', 8, 24, (i,t) => {
      const x=cx-1+round(1.6*cos(t)),y=h-4
      for(const d of [-1,1]){
        const a=x+7*d
        circle(a,y,3)
        dot(a,y)
        for(let j=0;j<3;j++)dot(a+1.6*cos(2*t+j*tau/3),y+1.6*sin(2*t+j*tau/3))
      }
      line(x-7,y,x-3,y-4); line(x-7,y,x,y)
      line(x-3,y-4,x,y); line(x,y,x+4,y-4)
      line(x+4,y-4,x+7,y); line(x+4,y-4,x+3,y-5)
      line(x-4,y-4,x-2,y-4)
      const k=2*t
      line(x-3,y-4,x+round(cos(k)),y-3+round(sin(k)))
      line(x+round(cos(k)),y-3+round(sin(k)),x+2*cos(k),y+2*sin(k))
      line(x-3,y-4,x+1,y-6)
      line(x,y-6,x+4,y-5)
      sprite(x+2,y-7,['###','##.'])
      for(let j=0;j<w;j++)if((j+2*i)%8<5&&abs(j-x)>11)dot(j,bottom)
    })

    trip('kuestenstrasse', 'Küstenstraße', 8, 24, (i,t) => {
      const x=cx+round(5*sin(t)), y=cy
      // Depth is quadratic to pull the lane markings towards the viewer.
      for(let j=0;j<5;j++)line(cx-4+j*.7,y-1-j,cx+4-j*.7,y-1-j)
      line(0,y,x-2,y); line(x+2,y,w-1,y)
      for(let j=0;j<8;j++){
        const u=(i+j*3)%24/24
        const a=u*u
        if(j%2===0)dot(x+(cx-x)*a,y+(h-1-y)*a)
        const b=round(2+(cx-2)*a)
        for(const d of [-1,1]) {
          const px=x+(cx-x)*a+d*b
          dot(px,y+round((h-y-1)*a))
          if(j%2)line(px+d*4,y+round((h-y-1)*a),px+d*4,y+round((h-y-1)*a)-1-round(2*a))
        }
      }
      for(const d of [-1,1])line(x+d*2,y,cx+d*(cx-1),bottom)
      line(2,y-1,8,y-4);line(8,y-4,14,y)
      line(w-4,y-1,w-9,y-3);line(w-9,y-3,w-13,y)
    })
  }
})()
