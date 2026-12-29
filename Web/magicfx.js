// Monochrome spell layers. All motion is a function of phase so the same
// effects work on stills and on individual frames of an existing animation.
(() => {
  const effects = [
    ['magic-broom','Hexenbesen','broom'], ['magic-hat','Hexenhut','hat'],
    ['magic-wand','Zauberstab','wand'], ['magic-motes','Feenstaub','spark'],
    ['magic-moon','Mondsichel','moon'], ['magic-runes','Runen','rune'],
    ['magic-flame','Geisterfeuer','flame'], ['magic-frost','Eiskristall','snow']
  ]
  const {PI, sin, cos, abs, round, floor, min, max} = Math
  const tau = 2*PI
  const unit = x => max(0,min(1,x))
  const broom = [
    '...............##',
    '.............##',
    '...........##',
    '.........##',
    '...#######',
    '.####..##',
    '###..####',
    '#..####',
    '..###'
  ]
  const hat = ['.###','..###','.#####','.#..##','#######','.......','..#.#']
  const moon = ['...####','..###','..##','..##','..##','..###','...###...#','....#####','.....###']
  const crystal = ['...#','.#.#.#','..###','##.#.##','..###','.#.#.#','...#']
  const flames = [
    ['...#','..##','..##..#','#.#####','###.###','##..###','.#####'],
    ['..#','..##','..###','..###.#','#.#####','###.###','##...##','.#####'],
    ['...#','...##','..###','#.###','#####.#','###.###','##...##','.#####'],
    ['....#','...##','..###.#','..#####','#.##.##','###..##','.#####']
  ]
  const runes = [
    [4,14,21,4,14,4,4], [17,10,4,14,4,10,17], [4,10,17,10,4,14,4],
    [17,21,14,4,4,4,4], [4,10,17,21,14,4,4], [4,4,14,4,14,21,4],
    [4,10,17,10,4,10,17], [17,10,4,4,21,14,4]
  ]
  function frame(src,w,h,effect,t) {
    const f = Uint8Array.from(src, Number), a = tau*t, cy = floor((h-1)/2)
    function dot(x,y,value=1) {
      x=round(x); y=round(y)
      if (x>=0 && y>=0 && x<w && y<h) f[y*w+x]=value
    }
    // A one-pixel dark outline keeps the silhouette intact on busy artwork.
    function stamp(x,y,rows) {
      for (const ink of [0,1]) rows.forEach((s,j)=>{
        for (let k=0;k<s.length;k++) if(s[k]==='#') {
          if (ink) dot(x+k,y+j)
          else for(let v=-1;v<=1;v++) for(let u=-1;u<=1;u++) dot(x+k+u,y+j+v,0)
        }
      })
    }
    switch(effect) {
      case 'magic-broom': {
        // Bristles uncover the picture on the outward sweep and draw it
        // back in on the return. The pause at the right keeps it legible.
        const x=round(w*unit(min(t/.5,(1-t)/.32)))
        const y=round((h-9)*(.5+.5*sin(a*2)))
        for(let j=0;j<h;j++) f.fill(0,j*w+x,(j+1)*w)
        for(let k=0;k<5;k++){
          const p=(t*3+k/5)%1
          dot(x-1-p*6, y+7-p*(k+3))
        }
        stamp(x,y,broom)
        break
      }
      case 'magic-hat': {
        // A little hat peeks over the lower edge and winks.
        const y=round(1+(h-1)*(.5-.5*cos(a))**3+sin(2*a))
        stamp(0,y,hat)
        if(t>.75 && t<.85) dot(4,y+6,0)
        for(let j=0;j<3;j++)
          dot(1+j*2,h-1-((t*2+j/3)%1)*3)
        stamp(w-5,cy+round(3*sin(a))-1,['.#.','###','.#.'])
        break
      }
      case 'magic-wand': {
        const x=round(4+2*sin(a)), y=round(h-7+2*sin(a)+10*max(0,-cos(a))**2)
        // Two ripples of a spell propagate from the illuminated tip.
        for(let k=0;k<2;k++){
          const q=(t+k/2)%1
          const px=round(7+q*w)
          for(const j of [0,h-1]) stamp(px-1,j-1,['.#.','###','.#.'])
        }
        const stick=[]
        for(let j=1;j<=h-1-y;j++){
          const k=round(x*(1-j/(h-1-y)))
          const last=round(x*(1-(j-1)/(h-1-y)))
          stick.push('.'.repeat(k)+'#'.repeat(last-k+1))
        }
        stamp(0,y+1,stick)
        stamp(x-2,y-2,['..#..','.###.','##.##','.###.','..#..'])
        dot(x-1,y+2)
        break
      }
      case 'magic-motes': {
        // Gently weaving tracks, with a bright diamond at the head of
        // each group and a trail of smaller floating grains.
        for(let k=0;k<7;k++){
          const p=(t+k*3/7)%1
          for(let j=0;j<3;j++){
            const q=(p+1-j*.15)%1
            const x=round((k+.5)*w/7+2*sin(q*tau+k))
            const y=h-round(q*(h+2))
            if (j===0 && (k===0||k===6)) stamp(x-1,y-1,['.#.','#.#','.#.'])
            else dot(x,y)
          }
        }
        break
      }
      case 'magic-moon': {
        const x=round((w+12)*(1-t))-12, y=round((h-8)-3*sin(t*PI))
        for(let j=0;j<4;j++){
          const px=round((1-t+j/4)%1*w), py=j%2?0:h-1
          dot(px,py)
          if(cos(a*2+j)>.6) stamp(px-1,py-1,['.#.','###','.#.'])
        }
        // Black disk behind the crescent.
        for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++)
          if(k*k+j*j<21)dot(x+5+k,y+4+j,0)
        stamp(x,y,moon)
        break
      }
      case 'magic-runes': {
        const start=floor((w%6)/2)
        for(let k=0;k<floor(w/6);k++){
          // Each rune opens from its centre, revealing the source beneath.
          const gap=round(min(t*30,(1-t)*35)-k*1.35)
          const glyph=runes[k%runes.length]
          for(let j=0;j<h;j++) if(abs(j-cy)>=gap) {
            const row=glyph[j-cy+3]||0
            for(let u=0;u<6;u++) dot(start+6*k+u,j,((row<<1)>>(5-u))&1)
          }
        }
        break
      }
      case 'magic-flame': {
        // Hollow tongues of fire curl up at the edges, leaving the centre
        // of a seven-row name unobstructed.
        for(let k=7;k<w-7;k++){
          if(sin(a*2+k*.65)>0) f[(h-1)*w+k]^=1
        }
        for(let side=0;side<2;side++){
          const rows=flames[floor(12*t+side)%4], x=side?w-7:0
          const sink=round(7*max(0,-cos(a))**2)
          stamp(x,h-rows.length+sink,rows)
          dot(x+2+2*sin(a+side),3+sink-((t*2+side/2)%1)*4)
        }
        break
      }
      case 'magic-frost': {
        // Ice dendrites spread from the two edges and then thaw.
        for(let side=0;side<2;side++){
          const q=(1-cos(a+side*PI/2))/2
          const cx=side?w-4:3
          const branches=crystal.map((s,j)=>Array.from(s,(v,i)=>
            abs(i-3)+abs(j-3)<=1+4*q?v:'.').join(''))
          stamp(cx-3,cy-3,branches)
          for(let k=0;k<w*q/2;k++){
            const x=side?w-1-k:k
            const y=k%7===4?1:0
            dot(x,y);dot(x,h-1-y)
            if(k%7===4){ dot(x+1,y);dot(x+1,h-1-y) }
          }
        }
        break
      }
    }
    return f
  }
  globalThis.MagicFX = {effects, frame}
})()
