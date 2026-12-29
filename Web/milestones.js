// Four shots of 28 frames. One-shot actions can continue over a cut.
// The final 48 × 12 transfer (including its header and padding) is 8128 bytes.
(() => {
  const {min,max,sin,cos,round,floor,abs,PI}=Math
  const clamp=x=>min(1,max(0,x))
  const ease=x=>{const p=clamp(x);return p*p*(3-2*p)}
  const sides=[-1,1]
  function film(key,category,director){
    return (w,h)=>drawFilm(w,h,kit=>{
      const {dot,line,loop}=kit
      // An opaque stamp with transparent spaces lets one actor hide the scenery.
      function stamp(x,y,rows){
        rows.split('/').forEach((row,v)=>{
          for(let u=0;u<row.length;u++)if(row[u]!==' ')dot(x+u,y+v,+(row[u]==='#'))
        })
      }
      function title(text,center=w/2,y=0,font='classic'){
        const {pixels,width}=ledText({text,font,spacing:1},h)
        pixels.forEach((v,n)=>{if(v)dot(floor(center-width/2)+n%width,y+floor(n/width))})
      }
      function shot(id,name,draw,speed=6){loop(key+'-'+id,name,speed,28,draw,category)}
      function glints(i){
        for(const [x,y,j] of [[4,2,7],[9,7,3],[w-5,8,4],[w-10,2,0]])
          kit.spark(x,y,[0,1,1,1,1,2,2,2,1,1,1,0,0,0][(i+j)%14])
      }
      director({...kit,c:w/2,base:h-1,shot,stamp,title,glints,clamp,ease})
    })
  }
  globalThis.shortFilm=film
  globalThis.apolloStory=film('apollo','Weltraum',({w,c,base,shot,stamp,title,dot,line,spark,glints})=>{
    shot('start','Saturn V startet',i=>{
      const y=base-10-round(13*clamp((i-10)/17)**2)
      line(1,base,w-2,base)
      stamp(c-9,base-8,'#####/#.#/#.#/####/#.#/#.#/####/#.#/###')
      stamp(c-2,y,'  #  / ### / #.# / ### / ### / #.# / ### / ### /#.#.#')
      if(i<10)title(String(3-floor(i/3.5)),c+10,0)
      if(i>=8)for(const d of sides){
        line(c+d,y+9,c+d*(1+i%3),y+11+i%2)
        for(let j=0;j<min(18,i-7);j++){
          const x=c+d*j,v=base-1-round((i-7)/9*(1+sin(j*1.6+i)))
          line(x,v,x,base)
        }
      }
    })
    shot('transit','Kurs auf den Mond',i=>{
      const x=-6+round((w-19)*i/27),y=base-4-round(3*sin(i/9))
      for(let j=0;j<=base;j++){
        const d=(j-5)**2
        const limb=7-d/5-i/3
        if(limb>=0)line(0,j,limb,j)
        const edge=w+1-i*.53+d/6
        line(edge,j,w,j)
        if(j===3||j===4||j===8)dot(edge+3+j%3,j,0)
      }
      for(let j=0;j<6;j++)dot((17*j+54-2*i)%w,(j*7)%10)
      stamp(x-1,y-2,'  ######    / ##..#.##   /#.####.#### / ##..#.##   /  ######    ')
      line(x-2-i%3,y,x-1,y)
    })
    function moon(){
      for(let j=0;j<w;j++)if(j%13<10)dot(j,base)
      stamp(1,base-1,'.###./#...#')
      stamp(w-8,base-1,'.####./#....#')
    }
    function eagle(x,y){
      stamp(x-6,y,'     ##    # /   ######  # /  ##....## # /  ########## / ########### /  #.......#  / ##       ## /###       ###')
    }
    shot('eagle','Eagle setzt auf',i=>{
      const p=ease(i/20),x=c+7-round(p*10),y=base-8-round(5*(1-p))
      moon();eagle(x,y)
      if(i<20){
        line(x,y+5,x,y+7+i%2)
        for(const d of sides)dot(x+d,y+6)
      }
      if(i>10&&i<26)for(const s of sides)for(let j=0;j<5;j++)
        dot(x+s*(i-10+2*j),base-1-(j+i)%2)
    })
    shot('step','Spuren im Mondstaub',i=>{
      moon()
      const x=c-3-min(14,i)
      eagle(x,base-8)
      for(let k=0;k<6;k++)if(i>=5+k*3){
        const u=x+9+k*4,v=base-3+(k%2)*2
        stamp(u,v,'##/#.')
      }
      if(i>10){
        title('1969',c+7,-2,'tiny')
        spark(w-4,2,[1,1,2,2,3,2,1,0][i%8])
        // A little dust falls back after the last footprint.
        if(i>=19&&i<26){
          const age=i-19
          dot(x+30+age,base-1-round(2*sin(age*PI/6)))
        }
      }
    })
  })

  globalThis.berlinStory=film('berlin','Stadtleben',({w,c,base,shot,stamp,title,dot,line,spark})=>{
    function tower(x){
      stamp(x-2,0,'..#/..#/..#/.###/#####/.###/..#/..#/.#.#/.#.#/##.##')
    }
    shot('date','Berlin, 9. November 1989',i=>{
      tower(4)
      // The title gives way to the date as the first wall panels arrive.
      // Keep the text above the wall on both displays.
      const raised=round(w*ease((i-8)/17))
      line(0,base,w-1,base)
      if(raised>0){
        line(0,base-2,raised-1,base-2)
        for(let x=0;x<raised;x+=6)dot(x,base-1)
      }
      if(i<12)title('BERLIN',c+4,-2-round(9*ease((i-8)/4)))
      else title('9.11.89',c+4,-2-round(9*(1-ease((i-11)/4))))
      if(i<10)for(let k=0;k<4;k++)dot(9+i*3+k,base-1)
      if(i%8<4)dot(4,0,0)
    })
    function barrier(i){
      const angle=ease((i-5)/20)*1.5
      const x=w-9,y=base-4
      line(0,base,w-1,base);stamp(x-1,y,'###/###/#.#/###/###')
      for(let j=0;j<20;j++){
        const u=x-j*cos(angle),v=y-j*sin(angle)
        dot(u,v);if(j%4<2)dot(u,v-1)
      }
      stamp(w-6,base-9,'######/#....#/#....#/######/#.##.#/#....#/#....#/#....#/#....#/#....#')
    }
    function car(x,i){
      stamp(x,base-7,'    #######     /   #..#...#     /  #...#....#    /############### /##.........#.###/################/  #.#     #.#   /  ###     ###   ')
      for(const d of [3,11])dot(x+d,base-1+i%2)
    }
    shot('open','Bornholmer Straße',i=>{
      barrier(i);car(round(1+7*ease(i/10)),i)
      if(i%5<3)spark(w-4,base-8,1)
      if(i>17)for(let j=0;j<3;j++)dot(5-j*2,base-2-j%2)
    })
    shot('drive','Die Grenze ist offen',i=>{
      barrier(27)
      const x=8+round(40*(i/27)**1.4)
      car(x,i)
      for(let j=0;j<4;j++)dot(x-2-(i+3*j)%10,base-1-j%3)
      if(i>8)for(let j=0;j<4;j++){
        const u=3+j*6,y=base-5-(j+i)%2
        stamp(u-1,y,' # /###/ # / # /# #')
        line(u-2,y+2*(j%2),u,y+2);line(u,y+2,u+2,y)
      }
    })
    shot('gate','Jubel am Brandenburger Tor',i=>{
      stamp(c-10,0,'        #.#.#/       #######/    #############/ ###################/#####################')
      for(let j=0;j<6;j++){
        const x=c-10+j*4
        line(x,5,x,base);dot(x+1,base)
      }
      line(0,base,w-1,base)
      for(const s of sides){
        for(let j=0;j<2;j++){
          const x=c+s*(14+j*5),y=base-5-round(sin(i*.63+j))
          stamp(x-1,y,' # /###/ # / # /# #')
          for(const d of sides)line(x,y+2,x+2*d,y+1+sin(i+j))
        }
        spark(c+16*s,2,[1,2,3,2,1,0,0][(i+(s+1)*2)%7])
      }
    })
  })

  // A ball's-eye view of Rio. The flight path continues over the edit
  // from the pitch diagram to the goalmouth.
  globalThis.rioStory=film('rio','Sport',({w,c,base,shot,stamp,title,dot,line,spark})=>{
    function ball(x,y){stamp(x-1,y-1,'.##./####/#.##/.##.')}
    shot('extra','Rio 2014 · Verlängerung',i=>{
      title(i<12?'RIO 14':'0:0',c,i<12?0:-1)
      for(let x=0;x<w;x++){
        if((x+i)%4<2)dot(x,base)
        if(i>11&&x>3&&x<w-4)dot(x,base-1)
      }
      if(i>11)for(const s of sides){
        const x=c+s*14
        stamp(x-3,1,'..###/.#...#/#.....#/#..#..#/#.....#/.#...#/..###')
        const a=i/2
        line(x,4,x+2*sin(a),4-2*cos(a))
      }
    })
    shot('cross','Flanke von links',i=>{
      line(0,0,w-1,0);line(0,base,w-1,base)
      line(2,1,2,base);line(w-3,0,w-3,base)
      stamp(w-12,2,'##########/#.......##/#........#/#........#/#........#/#.......##/##########')
      // A runner on the touchline and a second one cutting inside. Use
      // open and filled markers so the teams stay distinct on one colour.
      const q=clamp((i-12)/15),run=round((c-8)*ease(i/12))
      const x=6+run+round((c-14)*q),y=2+4*q*q
      stamp(3+run,2,'##/##')
      stamp(9+round((w-25)*ease(i/27)),base-3,'##/##')
      for(let j=0;j<2;j++){
        const u=6+9*j+round(8*ease(i/25))
        stamp(u,4+round(2*sin(i*.16+j)),' # /#.#/ # ')
      }
      if(i>12)line(x-4,y-1,x-3,y-1)
      spark(x,y,2)
    })
    shot('goal','Direkt ins Netz',i=>{
      const q=clamp((i-9)/15),x=i<9?4+i:13+(w-18)*q
      const y=i<9?2+5*(i/9)**2:7-3.8*sin(PI*q)
      line(0,base,w-1,base)
      const r=w-10
      line(r,1,r,base);line(r,1,w-4,1);line(w-4,1,w-2,base)
      for(let j=2;j<10;j++)for(let k=1;k<7;k++)if((j+k)%3===0)
        dot(r+k+round(3*max(0,sin((i-21)*.55))*j/9),j)
      // The boot follows through as the ball arcs into the far corner.
      if(i>=4&&i<18){
        const k=round(4*ease((i-4)/5)),foot=10-round(4*ease((i-10)/6))
        line(1,base,foot-2,base-2)
        line(foot-2,base-2,foot+k-1,base-3)
        line(foot,base-2,foot+k-1,base-2)
      }
      if(i>10&&i<24)line(x-7,y+1,x-4,y)
      if(i>=21)for(let k=-2;k<=3;k++)for(let j=-2;j<=3;j++)dot(x+k,y+j,0)
      ball(x,y)
    })
    shot('vier','1:0 und der vierte Stern',i=>{
      if(i<11){
        title('1:0')
        for(const s of sides)spark(c+13*s,5,1+i%3)
      }else{
        stamp(c-4,0,'..#####/.##.####/###..####/#########/.#######/..#####/...###/...###/..#####/.#######/#########')
        for(let j=0;j<4;j++){
          const x=c+[-17,-10,10,17][j]
          if(i>=11+j*3)stamp(x-2,3,'..#/#####/.###/.#.#')
          else dot(x,5)
        }
        for(let j=0;j<12;j++)if(abs(j*4-c)>5)dot(j*4,(i+j*7)%11)
      }
    })
  })

  globalThis.loginStory=film('arpanet','Cyber',({w,c,base,shot,stamp,title,dot,line,spark})=>{
    function host(x,i){
      stamp(x,0,'#########/#.......#/#.......#/#.......#/#########/#.......#/#########/#.......#/#.......#/#########')
      for(let j=0;j<3;j++){
        if((i+j)%4<2)dot(x+2+j*2,2)
        if((i+j*2)%7<4)dot(x+2+j*2,7)
      }
    }
    shot('hosts','29.10.69 · UCLA und SRI',i=>{
      host(1,i);host(w-10,i+3)
      title(i<14?'UCLA':'SRI',c,-1,'tiny')
      const x=11+round((w-23)*(i%14)/13)
      line(11,8,w-12,8);spark(x,8,2)
    })
    shot('lo','Die ersten zwei Zeichen',i=>{
      const n=i<5?0:i<13?1:2
      title('> '+('LO'.slice(0,n)),9+3*n)
      if(i%8<5)line(14+6*n,8,18+6*n,8)
      if(i>18){
        for(let j=0;j<3;j++){
          const x=(i*11+j*15)%w,y=(j*3+i)%10
          line(x,y,x+8,y)
        }
      }
    })
    shot('crash','Verbindung abgebrochen',i=>{
      host(1,i);host(w-10,i<4?i:1)
      const gap=round(8*ease(i/9))
      line(10,5,c-gap,5);line(c+gap,5,w-11,5)
      if(i<9){
        spark(c,5,3-i%3)
        for(const d of sides){
          const x=c+d*gap
          line(x,5,x-d,4-i%2)
          dot(x+2*d,6+i%3)
        }
      }else if(i<18){
        const r=min(3,i-8,18-i)
        line(c-r,5-r,c+r,5+r);line(c-r,5+r,c+r,5-r)
      }
      else title('+1H',c,0,'tiny')
    })
    shot('login','Zweiter Versuch · LOGIN',i=>{
      const n=min(5,1+floor(i/3))
      title('LOGIN'.slice(0,n),5+3*n)
      if(i<17)line(6+6*n,9,10+6*n,9)
      else stamp(w-8,3,'......# /.....##/....##/#..##/####/.##')
      for(let j=0;j<4;j++)dot((i+12*j)%w,base)
    })
  })
})()
