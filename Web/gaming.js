// Arcade controls, status displays and little victory sequences.
(() => {
  const { sin, cos, PI, floor, round, min, max, abs } = Math
  const sides=[-1,1]
  const mod=(a,n)=>((a%n)+n)%n
  globalThis.drawGaming=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const game=(id,name,n,paint,speed=6)=>loop('game-'+id,name,speed,n,paint,'Gaming')
    const bottom=h-1
    const twin=(s,r)=>s<0?cx-1-r:cx+r
    const labels=new Map()
    function label(text,x=cx,y=0,font='classic',bold=false){
      const key=[text,font,bold].join('/')
      if(!labels.has(key))labels.set(key,ledText({text,font,bold,spacing:1},h))
      const glyph=labels.get(key),left=round(x-glyph.width/2)
      glyph.pixels.forEach((value,k)=>{
        if(value)dot(left+k%glyph.width,y+floor(k/glyph.width))
      })
    }
    function glitter(i,x,y){
      for(const s of sides){
        const age=mod(i+3*s,12)
        spark(twin(s,x),cy+round(y*cos(PI*age/6)),age<5?2:1)
      }
    }
    function shout(x,y,s,k){
      if(k<0||k>6)return
      for(const v of [-1,0,1]){
        const end=min(6,k+2)
        line(x+s*k,y+v*(1+k*.6),x+s*end,y+v*(1+end*.6))
      }
    }

    game('pad','Controller',24,i=>{
      const x=cx-12,y=0
      sprite(x,y,[
        '...#####........#####...',
        '..##...##########...##..',
        '.##..................##.',
        '.#....................#.',
        '.#....................#.',
        '##........#..#........##',
        '#......................#',
        '#.....############.....#',
        '##...##..........##...##',
        '.#####............#####.'
      ])
      // Four directional presses, paired with the opposite action button.
      const k=floor(i/6)
      const [dx,dy]=[[-1,0],[0,-1],[1,0],[0,1]][k]
      spark(x+6,y+4,3)
      if(i%6<3)dot(x+6+2*dx,y+4+2*dy,0)
      for(const [a,b] of [[-1,0],[0,-1],[1,0],[0,1]]){
        const active=a===-dx&&b===-dy&&i%6<4
        const u=x+17+round(a*1.6),v=y+4+round(b*1.6)
        dot(u,v)
        if(active){dot(u+1,v);dot(u+1,v+1);dot(u,v+1)}
      }
      shout(x-2,y+4,-1,i%12)
      shout(x+25,y+4,1,(i+6)%12)
    })

    const heart=['..###.###..','.#########.','###########','###########','.#########.','..#######..','...#####...','....###....','.....#.....']
    game('hp','Drei Leben',30,i=>{
      const hp=[3,3,2,2,1,1,1,2,2,3][floor(i/3)]
      for(let j=0;j<3;j++){
        const x=cx-18+j*13
        const hit=i>=6&&i<9&&j===2||i>=12&&i<15&&j===1
        const y=1+(hit?1:0)
        heart.forEach((row,k)=>[...row].forEach((value,l)=>{
          if(value!== '#')return
          const edge=heart[k-1]?.[l]!=='#'||heart[k+1]?.[l]!=='#'||row[l-1]!=='#'||row[l+1]!=='#'
          if(edge||j<hp&&!(k===2&&(l===2||l===3)))dot(x+l,y+k)
        }))
      }
      const a=i<21?i-16:i<27?i-21:i-27
      if(a>=0){
        const x=cx+(i>=21?13:0)
        spark(x,8-a*2,2)
        dot(x+3,9-a*2)
        dot(x-3,9-a*2)
      }
      glitter(i,20,3)
    })

    game('level','Level Up',24,i=>{
      label('LVL UP',cx,-round(max(0,sin(i*PI/6))),'tall')
      for(const s of sides)for(let k=0;k<3;k++){
        const x=twin(s,19+round(sin(i*PI/12+s))),y=mod(k*5-i*1.25,15)-3
        line(x-1,y+1,x,y)
        line(x,y,x+1,y+1)
        dot(x,y+2)
      }
    })

    game('coin','Münze +1',24,(i,t)=>{
      const x=cx-8,y=cy+round(sin(t)),r=round(4.5*abs(cos(t)))
      for(let j=-4;j<=4;j++){
        const a=round(r*[1,1,1,.8,.55][abs(j)])
        for(const s of sides){
          dot(x+s*a,y+j)
          dot(x+s*max(0,a-1),y+j)
        }
        if(abs(j)===4)line(x-a,y+j,x+a,y+j)
      }
      if(r>=3)line(x,y-2,x,y+2)
      if(r>=4){dot(x-1,y-1);line(x-1,y+2,x+1,y+2)}
      const k=(i+5)%12
      const lift=round(1.7*cos(k*PI/6))
      label('+1',cx+7,lift,'classic',true)
      glitter(i,18,3)
    })

    game('gg','GG!',24,i=>{
      for(const [j,l] of ['G','G','!'].entries()){
        const age=mod(i-3*j,12)
        const y=age<=6?-round(2*sin(age*PI/6)):0
        label(l,cx-7+j*8,y,'classic',true)
      }
      for(const s of sides)for(let j=0;j<6;j++){
        const y=(i+j*7)%12
        const x=twin(s,12+(j*7)%9+round(sin((i+j)*PI/6)))
        dot(x,y)
        if(j%2)dot(x+s,y+(j===3?-1:1))
      }
    })

    game('ready','Ready · Go!',32,i=>{
      // Roll both words a row at a time instead of hard-cutting the large type.
      const shift=max(0,i%16-5)
      if(i<16){
        label('READY',cx,-shift,'tall')
        if(shift)label('GO!',cx,10-shift,'tall',true)
        for(const s of sides){
          const x=twin(s,19),y=cy
          line(x,y-3,x-s*2,y);line(x,y+3,x-s*2,y)
          if(i%8<4)line(x+s*2,y-2,x+s*2,y+2)
        }
      } else {
        label('GO!',cx,-shift,'tall',true)
        if(shift)label('READY',cx,10-shift,'tall')
        for(const s of sides)for(let j=0;j<2;j++){
          const x=twin(s,10+(j*5+i)%10)
          if(shift&&abs(x-cx)<18)continue
          line(x,cy-3,x+3,cy);line(x,cy+3,x+3,cy)
        }
      }
      if(!shift)for(let j=0;j<w;j++)if(j<i*w/32)dot(j,bottom)
    })

    game('score','Highscore',32,i=>{
      const score=9980+min(i,19)
      label('HI',cx-14,0,'tiny')
      for(const [j,l] of [...String(score)].entries())label(l,cx-4+j*6,0,'tall')
      const x=w-4
      if(i<20)line(x,bottom-1,x,bottom-1-round(i*8/19))
      else spark(x,cy,1+floor((i-20)/2)%3)
      line(3,9,12,9)
      line(3,1,12,1)
    })

    game('boss','Bossleiste',28,i=>{
      const shake=i<16&&i%4===0
      const x=1+(shake?1:0)
      sprite(x,0,[
        '#.........#',
        '##..###..##',
        '###########',
        '.#########.',
        '.#..###..#.',
        '.##..#..##.',
        '..#######..',
        '...#.#.#...',
        '...#####...'
      ])
      const a=15,b=w-2
      label('BOSS',(a+b)/2,-3,'tiny')
      const power=i<16?1-floor(i/4)*.25:i<20?0:(i-20)/8
      line(a,6,b,6);line(a,10,b,10)
      line(a,6,a,10);line(b,6,b,10)
      const n=floor((b-a-2)/3)
      for(let j=0;j<round(n*power);j++)line(a+2+j*3,8,a+3+j*3,8)
      if(i>=16&&i<20){
        spark(6,5,3);dot(2,9);dot(10,9)
      }
      if(shake){dot(3,10);dot(7,10);dot(11,10)}
      else line(4,10,8,10)
      // Successive hits scatter chips of armour. On recovery they return.
      for(const s of sides){
        const age=i<20?i%4:floor((27-i)/2)
        const u=s<0?a+3:b-3
        line(u,4,u+s*age,4-age)
        dot(u-s,2-age*.7)
      }
    })

    const reels=[
      ['..#..','#####','.###.','##.##','#...#'],
      ['..#..','.#.#.','#...#','.#.#.','..#..'],
      ['.#.#.','#####','#####','.###.','..#..']
    ]
    game('slots','Jackpot',32,i=>{
      for(let j=0;j<3;j++){
        const x=cx+10*(j-1)
        const age=max(0,12+j*4-i)
        const shift=round(21*(age/(12+j*4))**1.5)
        for(let y=1;y<10;y++){
          const r=mod(y-3+shift,21)
          if(r%7>=5)continue
          const row=reels[floor(r/7)][r%7]
          for(let k=0;k<5;k++)if(row[k]==='#')dot(x-2+k,y)
        }
      }
      for(const s of sides){
        line(cx+5*s,1,cx+5*s,9)
        line(cx+15*s,0,cx+15*s,10)
        if(i<20)spark(cx+18*s,5,2)
        else shout(cx+s*16,5,s,(i-20)%6)
      }
      line(cx-15,0,cx+15,0);line(cx-15,10,cx+15,10)
    },7)

    game('checkpoint','Checkpoint',24,(i,t)=>{
      const flag=cx-7
      line(flag,0,flag,bottom)
      line(flag-3,bottom,flag+3,bottom)
      for(let j=0;j<14;j++){
        const top=1+round(sin(t*2-j*.32))
        for(let k=0;k<8;k++){
          if(k===0||k===7||j===13||(floor((j-1)/3)+floor((k-1)/3))%2===0)dot(flag+j+1,k+top)
        }
      }
      for(const s of sides){
        for(let j=0;j<4;j++)dot(twin(s,10+j*3),bottom)
        spark(twin(s,13),cy+2*sin(t+s),2)
        dot(twin(s,18),cy+3*cos(t+s))
      }
    })

    game('afk','AFK',24,(i,t)=>{
      label('AFK',cx-9,0,'tall',true)
      const x=cx+2,y=4+round(sin(t))
      sprite(x,y,['..#####..','.#######.','#########','#..###..#','.#######.','..#####..'])
      for(let j=0;j<2;j++){
        const age=mod(i+j*6,12)
        sprite(x+10+round(age*.63),7-round(age*.83),['###','..#','.#.','#..','###'])
      }
    })

    const helmet=['..#####..','.#######.','#########','##.....##','#..#.#..#','##.....##','.#######.','..##.##..']
    game('coop','Co-op',24,(i,t)=>{
      for(const s of sides){
        const x=cx+s*(12+round(2*cos(t))),y=2-round(max(0,s*sin(t))*2)
        sprite(x-4,y,helmet)
        dot(x-4*s,y+1)
        line(x-s*3,y+7,x-s*5,y+5)
        if(i>8&&i<16)dot(x+s*2,y+4)
      }
      if(i<8||i>16)spark(cx,cy,3)
      else sprite(cx-3,cy-2,['.##.##.','#######','#######','.#####.','..###..','...#...'])
    })

    const cup=['..#########..','###.######.##','#.#.######..#','#.#########.#','.###########.','....#####....','.....###.....','......#......','....#####....','...#######...']
    game('cup','Siegerpokal',24,(i,t)=>{
      const x=cx-6,y=round(.5+.5*cos(t))
      sprite(x,y,cup)
      for(const s of sides){
        for(let j=0;j<3;j++){
          const a=t+2*PI*j/3
          const u=twin(s,13+round(4*cos(a)))
          spark(u,cy+round(4*sin(a)),cos(a)>.1?2:1)
        }
      }
      const shine=round((i%12)*.75)
      if(shine<6)dot(x+4+shine,y+2,0)
    })

    game('respawn','Respawn',32,(i,t)=>{
      const age=abs(i-16),spread=max(0,10-age)
      helmet.forEach((row,j)=>[...row].forEach((v,k)=>{
        if(v!=='#')return
        const phase=(j*31+k*13)%17
        const travel=max(0,spread-phase*.22)
        const x=cx+k-4+(k-4)*travel*.33
        const y=1+j+sin(phase)*travel*.46
        dot(x,y)
      }))
      for(const s of sides){
        line(cx+s*2,10,cx+s*10,10)
        line(cx+s*10,10,cx+s*13,8)
        spark(cx+s*(17+cos(t*3)),cy+round(3*sin(t*2)),i%8>=5?2:1)
      }
    })

    game('stick','Joystick',24,(i,t)=>{
      const base=cx-3,dx=round(5*sin(t)),y=round(abs(dx)*.3)
      const x=base+dx
      for(const a of [-1,0,1])line(base+a,7,x+a,y+3)
      sprite(x-3,y,['..###..','.##.##.','#######','.#####.','..###..'])
      sprite(cx-10,7,['..################..','.##..............##.','##..############..##','####################'])
      line(cx+4,6,cx+7,6)
      if(i%6<3)line(cx+4,5,cx+7,5)
      for(const s of sides)for(let j=0;j<2;j++){
        const u=twin(s,13+j*4+round(max(0,s*dx*.4)))
        if(dx*s>0||j===0){line(u,cy-2,u+2*s,cy);line(u,cy+2,u+2*s,cy)}
      }
    })

    // Four-column capitals keep both words visible on a single row of text.
    const ending={
      G:[7,8,8,11,9,9,7],A:[6,9,9,15,9,9,9],M:[9,15,15,9,9,9,9],
      E:[15,8,8,14,8,8,15],O:[6,9,9,9,9,9,6],V:[9,9,9,9,9,6,6],R:[14,9,9,14,10,9,9]
    }
    game('over','Game Over',32,(i,t)=>{
      for(const [j,c] of [...'GAMEOVER'].entries()){
        const phase=mod(i-j*2,32)
        const y=2-(phase<6?round(2*sin(phase*PI/6)):0)
        const x=cx-21+j*5+(j<4?0:3)
        ending[c].forEach((v,k)=>{
          for(let a=0;a<4;a++)if(v&(8>>a))dot(x+a,k+y)
        })
      }
      const r=round((cx-2)*(.5+.5*cos(t)))
      line(cx-r-1,bottom,cx+r,bottom)
    })
  }
})()
