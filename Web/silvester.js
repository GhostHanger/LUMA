// Little light shows. Positions are deterministic, so the preview and the
// individual frames stored on the badge show the exact same spark trails.
(() => {
  const {sin,cos,PI,round,floor,abs,min,max}=Math
  const tau=2*PI
  const unit=t=>min(1,max(0,t))
  const mix=(a,b,t)=>a+(b-a)*t
  const sides=[-1,1]
  globalThis.drawSilvester=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const show=(id,name,n,paint,speed=7)=>loop('neujahr-'+id,name,speed,n,paint,'Silvester')
    const bottom=h-1
    const mirror=(s,d)=>s<0?cx-1-d:cx+d
    function flare(x,y,age,radius=4,branches=8){
      if(age<0||age>=11)return
      const u=age/11, r=radius*(1-(1-u)**3)
      if(age<=2)spark(x,y,2)
      for(let j=0;j<branches;j++){
        if(age>6&&(age+j)%3===0)continue
        const a=tau*j/branches
        const d=r*(j%2 ? .83 : 1)
        const p=t=>[x+t*cos(a),y+t*sin(a)+u*u*1.6]
        line(...p(d*(.54+.46*u)),...p(d))
      }
    }
    function lights(i){
      for(const [x,y,j] of [[2,cy-2,0],[10,2,6],[cx,0,9],[w-7,1,1],[w-2,cy+1,4],[12,bottom-1,2]]){
        if((i+j)%12<8)dot(x,y)
      }
    }
    function caption(text,y=0,font='classic',bold=false,visible=()=>true){
      const shape=ledText({text,font,bold,spacing:1},h)
      const dx=floor((w-shape.width)/2)
      shape.pixels.forEach((v,n)=>{
        const x=dx+n%shape.width,b=floor(n/shape.width)+y
        if(v&&visible(x,b))dot(x,b)
      })
    }

    const heartWing=[[0,-2],[1,-3],[2,-4],[3,-4],[4,-4],[5,-4],[6,-4],[7,-3],
      [8,-2],[8,-1],[8,0],[7,1],[6,2],[5,2],[4,3],[3,3],[2,4],[1,4],[0,5]]
    show('herz','Herzfeuerwerk',32,i=>{
      const age=(i+13)%32
      for(const s of sides)flare(mirror(s,16),cy,(age+8+s*4)%32,4.7)
      if(age<6){
        line(cx,bottom-age,cx,bottom-age+2)
        dot(cx-1,bottom-age+1)
      }else if(age<26){
        const lift=unit((age-5)/6),fall=max(0,age-18)
        const scale=lift*(1+fall*.067)
        for(const s of sides)heartWing.forEach(([x,y],j)=>{
          if(fall&&(13*j+2*s+17)%17<fall*2)return
          dot(mirror(s,x*scale),cy+y*scale+.085*fall*fall)
        })
        if(age<11)spark(cx,cy,2)
        if(age>12)for(const s of sides)spark(mirror(s,11),cy-3,(age+s*2)%7<3?2:1)
      }
      lights(i)
    },6)

    show('skyline','Silvesternacht',30,i=>{
      for(const [x,d] of [[7,6],[cx,17],[w-7,26]]){
        const k=(i+d)%30
        if(k<4)line(x,7-k,x,8-k)
        flare(x,3,k-4,4.4,11)
      }
      // Lighted windows, terraced rooftops and a tower antenna.
      for(let x=0;x<w;x++){
        const j=floor(x/4),height=[1,3,2,1,2,0,1,3,2,1,2,3][j]
        for(let y=0;y<=height;y++)if(y!==1||x%2===0)dot(x,bottom-y)
      }
      const tower=cx-7
      line(tower,bottom-5,tower,bottom)
      line(tower-1,bottom-4,tower+1,bottom-4)
      if(i%10<6)dot(tower,bottom-7)
    })

    show('goldregen','Goldregen',32,i=>{
      // Falling cinders keep the gaps between the three salvos alive.
      for(let j=0;j<14;j++){
        const k=(i+7*j)%16
        if(k<12)dot((j*13+2)%w+sin(k*.5),k)
      }
      for(const [x,d,scale] of [[cx,12,1],[7,26,.76],[w-8,20,.75]]){
        const age=(i+d)%32
        if(age<6)line(x,bottom-age,x,bottom-age+2)
        else for(const s of sides)for(let branch=0;branch<5;branch++){
          const a=age-6
          const end=20-branch+(s>0?1:0)
          if(a>end)continue
          const point=u=>[
            x+s*(2+branch*2.35)*scale*(1-Math.exp(-.18*u)),
            cy+1-(1-.08*branch)*u*scale+.07*u*u
          ]
          line(...point(max(0,a-1.6)),...point(a))
          if(a>3&&(a+branch)%3===0)dot(...point(a-3))
        }
      }
    })

    show('fontaene','Funkenfontäne',24,(i,t)=>{
      for(const s of sides){
        // Parabolic jets. Each pair starts in the centre and curves outwards.
        for(let j=0;j<11;j++){
          const age=(i+7*j+(s>0?0:4))%12
          const p=u=>[mirror(s,.7+u*(.24+j*.16)),bottom-1-(1.4+j%4*.43)*u+.215*u*u]
          if(j%3)line(...p(max(0,age-1)),...p(age))
          else dot(...p(age))
        }
        line(mirror(s,0),bottom,mirror(s,3),bottom)
        spark(mirror(s,17),cy+round(2*cos(t+s)),(i+2*s)%8<3?2:1)
      }
    })

    show('bengalrad','Bengalrad',24,(_,t)=>{
      for(let j=0;j<3;j++){
        const a=t+tau*j/3
        for(let k=0;k<14;k++){
          const r=1+k*.34
          dot(cx+1.6*r*cos(a-.09*k),cy+r*sin(a-.09*k))
        }
        for(let k=0;k<7;k++){
          const r=6+k*.9
          dot(cx+1.6*r*cos(a-1.3-.17*k),cy+r*sin(a-1.3-.17*k))
        }
      }
      spark(cx,cy,2)
      for(const s of sides){
        spark(mirror(s,17),cy+3*sin(t+s),2)
        dot(mirror(s,19),cy-3*sin(t+s))
      }
    })

    show('raketenstart','Raketensalve',30,i=>{
      for(let j=0;j<3;j++){
        const age=(i+8+j*10)%30,base=cx+(j-1)*11
        const center=base+2*(j-1)
        if(age<9){
          const x=round(mix(base,center,age/8)),y=bottom-1-round(age*age*.145)
          sprite(x-1,y-4,['.#.','###','###','.#.','#.#'])
          dot(x,y+1)
          if(age%2)dot(x,y+2)
          for(let k=0;k<age-2;k+=2)dot(mix(base,center,k/8),bottom-k)
        }
        flare(center,3,age-8,6,12)
        line(base-2,bottom,base+2,bottom)
        if(age>19)line(base,bottom,base,bottom-(age-20)*.4)
      }
    })

    show('wunderkerze','Wunderkerzen',24,(i,t)=>{
      for(const s of sides){
        const a=cx+s*(10+round(2*sin(t))),b=cy-1+round(s*cos(t))
        line(cx+s*2,bottom,a,b)
        spark(a,b,2)
        for(let j=0;j<12;j++){
          const angle=tau*j/12+.08*cos(4*t)
          const age=(i+j*7+s+2)%6
          const p=r=>[a+r*1.27*cos(angle),b+r*sin(angle)+.035*r*r]
          if(age<4)line(...p(max(0,age-1)),...p(age+1))
          else dot(...p(age+1))
        }
      }
    },6)

    show('komet','Feuerkomet',28,i=>{
      lights(i)
      for(let j=0;j<10;j++){
        const x=w-2-2*j
        dot(x,bottom-(j%3===0?1:0))
        if((i+j)%7<4)dot(x-1,bottom-1)
      }
      const phase=(i+11)%28
      if(phase<=20){
        for(let j=0;j<12;j++){
          const k=phase-j
          const x=round((w-10)*k/16)+1
          const y=round(bottom-2-.82*k+.031*k*k)
          if(j===0&&phase<16)spark(x,y,3)
          if(j>2||phase<16)dot(x,y)
          if(j<7&&j>0)dot(x-1,y+1)
          if(j>3)dot(x-1,y+(j*5+i)%4)
        }
      }
      flare(w-9,cy-1,phase-16,6.4,12)
      for(let j=0;j<6;j++)dot(2+j*4,bottom)
    })

    show('wasserfall','Lichtervorhang',24,(i,t)=>{
      for(let j=1;j<w;j+=3){
        const y=1+round(sin(t+j*.31))
        dot(j,y);dot(j+1,y)
        const age=(i+j*7+floor(j/3))%12
        if(age<10){
          line(j,y+age,j,y+max(0,age-2))
          if(age+2<bottom)dot(j+1,y+age+2)
        }else if(age===10)spark(j,bottom-1,2)
      }
    },6)

    show('uhr','Mitternacht',32,i=>{
      const y=-round(max(0,i%16-12)*11/4)
      const draw=(text,dy)=>caption(text,dy,'classic',false,x=>abs(x-(cx-.5))>1||i%8<5)
      draw(i<16?'23:59':'00:00',y)
      if(y<0)draw(i<16?'00:00':'23:59',y+11)
      for(const s of sides){
        const x=mirror(s,17)
        if(i<16)spark(x,cy+3*sin(tau*i/16+s),1+floor(i/4)%2)
        else flare(x,cy,i-16,4.5)
      }
    },6)

    show('countdown','3 · 2 · 1',32,i=>{
      const k=floor(i/8),age=i%8
      if(k<3){
        caption(String(3-k),0,'tall',true)
        for(const s of sides)for(let j=0;j<8-age;j++){
          const x=mirror(s,6+j*2)
          line(x,cy-1,x,cy+1)
        }
      } else {
        for(const s of sides)flare(mirror(s,11),cy,age,5.6)
        spark(cx,cy,3)
        if(age>=5)for(const s of sides)for(let j=0;j<2*(age-4);j++){
          const x=mirror(s,20-j*2)
          line(x,cy-1,x,cy+1)
        }
      }
    },6)

    show('2027','Hallo 2027',24,i=>{
      caption('2027',0,'tall')
      for(const s of sides){
        const age=(i+6+6*s)%24
        const x=mirror(s,18)
        if(age<5)line(x,bottom-age,x,bottom+1-age)
        else flare(x,cy-1,age-5,4)
        if(age>=16)dot(x,cy+(age-16)%3)
      }
    },6)

    show('frohes-neues','Frohes Neues',32,i=>{
      const dy=-max(0,i%16-6)
      caption(i<16?'FROHES':'NEUES',dy)
      if(dy<0)caption(i<16?'NEUES':'FROHES',dy+9)
      for(const s of sides){
        const k=(i+4+4*s)%16
        spark(mirror(s,20),cy+round(3*sin(tau*k/16)),k<8?2:1)
        dot(mirror(s,19),cy+3*cos(tau*k/16))
      }
    },6)

    show('klee','Glücksklee',24,(i,t)=>{
      const x=cx+round(1.4*sin(t))
      sprite(x-6,0,[
        '..##...##....',
        '.####.####...',
        '.####.####...',
        '..###.###....',
        '.....#.......',
        '..###.###....',
        '.####.####...',
        '.####.####...',
        '..##..####...',
        '.........##..',
        '...........#.'
      ])
      for(const s of sides){
        spark(mirror(s,12),cy+round(s*2*sin(2*t)),2)
        spark(mirror(s,18),cy+round(s*3*cos(t)),1+floor((i+(s>0?4:0))/4)%2)
      }
    },6)

    show('partyhut','Partyhut',24,(i,t)=>{
      const tip=cx+round(2*sin(t))
      for(let y=2;y<10;y++){
        const l=round(mix(tip,cx-7,(y-2)/8)),r=round(mix(tip,cx+7,(y-2)/8))
        for(let x=l;x<=r;x++)if(x===l||x===r||(x+y+i)%6<3)dot(x,y)
      }
      spark(tip,1,2)
      line(cx-8,10,cx+8,10)
      for(const s of sides)for(let j=0;j<5;j++){
        const y=(i+j*5)%12,x=mirror(s,10+(j*7)%11+sin(t+j))
        if(j===2)spark(x,y,2)
        else dot(x,y)
      }
    },6)

    show('sekt','Korkenknall',28,i=>{
      // The bottle fizzes before the cork takes off.
      for(let j=0;j<5;j++){
        const u=(i+3*j)%14
        dot(cx-15+sin(j+u*.36),bottom-u*.8)
      }
      sprite(cx-13,bottom-8,[
        '...........##',
        '..........###',
        '......######.',
        '.....#######.',
        '....#..##....',
        '...###.#.....',
        '..#####......',
        '.#####.......',
        '.####........'
      ])
      if(i<4||i>21)sprite(cx,0,['.##','###'])
      else{
        const a=i-4,x=cx+round(a*1.4),y=1+round(.071*a*a-.52*a)
        sprite(x,y,['.##','###'])
        for(let j=0;j<11;j++){
          const k=a-j%6
          if(k<1||k>10)continue
          const u=k*(.4+j*.13),v=2+k*((j%4-2)*.24)+.067*k*k
          dot(cx+u,v)
          if(j%4===0)dot(cx+u-1,v)
        }
      }
      spark(5,cy+1,1+floor(i/7)%2)
      spark(w-8,cy-2,1+floor(i/7+1)%2)
    })
  }
})()
