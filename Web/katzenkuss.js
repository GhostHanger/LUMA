// One gesture across the first cut. The kiss leaves the right edge of the
// close-up and enters the next shot from the left at the same height.
globalThis.catKissStory=shortFilm('katzenkuss','Katzen',({
  w,h,c,base,shot,stamp,sprite,dot,line,spark,ease,title
})=>{
  const {round,sin,cos,PI,max}=Math
  const top=h-11, sides=[-1,1]
  function twinkle(x,y,i){
    spark(x,y,[0,1,1,2,2,1,1,0,0,0,0,0][i%12])
  }
  const hearts=[
    '#.#/###/.#.',
    '.#.#./#####/.###./..#..',
    '.##.##./#######/#######/.#####./..###../...#...',
    '.##...##./####.####/#.#######/#########/.#######./..#####../...###.../....#....'
  ]
  function heart(x,y,size){
    stamp(x-1-size,y,hearts[size])
  }

  // Keep a dark row between the eyes and muzzle, even while puckering.
  function kitten(x,eyes,look=0,kiss=false){
    sprite(x-7,top,[
      '#.............#',
      '###.........###',
      '#..#########..#',
      '#.............#',
      '#.............#',
      '#.............#',
      '#.............#',
      '#.............#',
      '.#...........#.',
      '..#.........#..',
      '...#########...'
    ])
    for(const s of sides){
      const eye=x+look+s*3
      if(eyes==='closed')line(eye-1,top+4,eye+1,top+4)
      else if(eyes==='happy'||(eyes==='wink'&&s>0))stamp(eye-1,top+4,'.#./#.#')
      else line(eye,top+4,eye,top+5)
      if(!kiss||s<0){
        line(x+s*9,top+5,x+s*11,top+4)
        line(x+s*8,top+7,x+s*10,top+8)
      }
    }
    if(eyes==='closed')stamp(x+1,top+6,'#./.#/#.')
    else if(kiss)stamp(x,top+7,'##./.##')
    else stamp(x+look-2,top+7,'#.#.#/.#.#.')
  }
  const start=c-8
  const paw='..#.#../#.#.#.#/#.....#/...#.../..###../.#####.'
  function wave(hand,y){
    for(const s of sides)line(hand+2*s,y+5,start+14+2*s,base)
    stamp(hand-3,y,paw)
  }
  shot('winken','Die Katze winkt',i=>{
    const a=PI*(i+2)/4
    const x=start+round(.6*sin(a))
    const y=top+round(1+cos(a)+2*ease((i-24)/4))
    const hand=start+18+round(2.4*cos(a))
    kitten(x,i>=13&&i<=15?'wink':'open')
    wave(hand,y)
    if(i<24&&cos(a)>.5)stamp(hand+6,y-1,'#./.#/.#/#.')
    twinkle(4,1,i)
    twinkle(2,9,i+6)
    if(cos(a)<0)twinkle(w-5,4,i+2)
  })

  shot('kuss','Ein Kuss von der Pfote',i=>{
    const x=round(start+(11-start)*ease(i/9))
    const eyes=i>=7&&i<=12?'closed':i>=5&&i<18?'happy':'open'
    kitten(x,eyes,i>=3?1:0,i>=3&&i<14)
    // The paw comes up beside the muzzle. Its opaque outline must never
    // erase the mouth or the right eye when the heart lifts off.
    const hand=x+round(20-12*ease(i/6)+6*ease((i-10)/8))
    const y=top+round(3+5*ease(i/6)+3*ease((i-17)/6))
    if(i<3)wave(hand,y)
    else if(i<4)stamp(hand-3,y,paw)
    else if(i<23)stamp(hand-3,y-1,'......./..###../.#.#.#./#..#..#')
    if(i<18){
      twinkle(w-6,3,i)
      twinkle(w-12,8,i+6)
    }
    if(i>=10){
      const age=i-10
      const u=x+7+round(1.35*age+(w-x-7-1.35*17)*(age/17)**2)
      const v=top+(age<7?7-age:1+round(2*sin(PI*ease((age-7)/10))))
      const size=age<3?0:age<6?1:age<9?2:3
      if(age<4){
        // Only clear the cheek behind the kiss, keeping both eyes visible.
        for(let j=v-1;j<=v+3+size;j++)for(let k=u-size-2;k<=u+size+2;k++)
          if(k>x+5)dot(k,j,0)
      }
      if(age>=10){
        line(u-8,v+3,u-6,v+3)
        dot(u-10,v+3)
        twinkle(u-8,v,i)
        if(age>=12)twinkle(u-12,v+6,i+5)
      }
      heart(u,v,size)
    }
  })

  shot('herz','Ein Herz für dich',i=>{
    const x=c-1
    const settle=ease((i-14)/4)
    // The left palm follows the kiss from below. Both hands fold in to hold it.
    stamp(x-3,top,'.#####./##.#.##/#######/#.###.#/.#...#./..###..')
    for(const s of sides){
      const reach=s===-1?8+2*ease((i-10)/3):6
      const hand=x+s*round(reach+(5-reach)*settle)
      const y=top+round((s===-1?8:4+sin(i*.6))*(1-settle)+7*settle)
      line(x+s*3,base,hand,y)
      line(x+s*4,base,hand+s,y)
    }
    stamp(x+9,top+2,'####..#...#/#...#.#...#/#...#.#...#/#...#.#...#/#...#.#...#/#...#.#...#/####...###.')
    // Slow down above the outstretched hand, then slide down under the chin.
    const u=i<3?round((x-15)*i/3):x-max(0,18-i)
    const v=top+round(1+ease((i-4)/4)+5*ease((i-10)/5))
    if(i<12){
      line(u-10,v+2,u-7,v+2)
      dot(u-12,v+2)
      twinkle(u-7,v,i+2)
    }
    if(i===19||i===20||i===25||i===26){
      stamp(x-3,base-4,'.##.##./#######/.#####./..###../...#...')
    }else heart(u,v,i<6?3:i<11?2:1)
    if(i>=15){
      twinkle(x-10,3,i-15)
      twinkle(x-13,8,i-12)
      twinkle(3,4,i-9)
      twinkle(x+7,1,i-13)
      twinkle(x+18,base,i-11)
    }
  })

  shot('name','Ich mag dich',i=>{
    const dx=(w-44)/2
    const center=dx+27
    title('ICH MAG',center,-3,'tiny')
    // A single heart separates into two, clearing the lower line for DICH.
    const distance=round(13*ease((i-3)/7))
    const pulse=i%7<3?1:0
    for(const s of sides)heart(center+s*distance,base-2-pulse,pulse)
    if(i>=10)title('DICH',center+.5,base-7,'tiny')
    stamp(dx,top,'#.....#/##...##/#######/##.#.##/#######/.##.##./..###../.#####./.##.##./.##.##./###.###')
    if(i===7||i===8||i===22)stamp(dx+1,top+3,'..#..')
    const tip=dx+8+round(sin(i*PI/6))
    line(dx+5,base-1,dx+8,base-2)
    line(dx+8,base-2,tip,base-4+round(cos(i*PI/6)))
  },5)
})
