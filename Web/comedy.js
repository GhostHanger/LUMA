// Eight silent comedies. Reuse actors and props across cuts within a film.
// Space in a sprite preserves the background, a period erases it.
(() => {
  const {min,max,round,floor,abs,sin,cos,PI}=Math
  const sides=[-1,1]
  const films=[]
  function comedy(category,name,key,director){
    films.push([category,name,shortFilm('fun-'+key,category,director)])
  }

  comedy('Katzen','Einmal durchs Wohnzimmer','sauger',({w,c,base,shot,stamp,dot,line,spark,ease})=>{
    const perched='#.....#/##...##/#######/##.#.##/#######/ ###.# / ##### '
    function sofa(x){
      stamp(x-10,base-5,'##                ##/###              ###/####################/##................##/ ################## /  ##            ##')
    }
    function vacuum(x,i){
      stamp(x-8,base-3,'  #############  / ##...........## /#################/  ###       ###')
      dot(x-4+(i%9),base-2)
      line(x+6,base-1,x+8+i%2,base)
    }
    function room(pan){
      sofa(11-pan)
      stamp(39-pan,base-9,'  #..# /#..###./.####.#/ #.#.# /   ##  /#######/.#...#./.#...#./..###..')
      stamp(55-pan,base-10,'##########/#...#....#/#...#....#/##########/#...#....#/#...#....#/##########')
      stamp(82-pan,base-10,'  ##### / #######/#########/    # /    # /    # /    # /    # /    # /   ### / #######')
    }
    function passenger(x,t){
      const y=base-10
      stamp(x-3,y,perched)
      line(x+2,y+5,x+6,y+5)
      line(x+6,y+5,x+8,y+3+sin(t));line(x+8,y+3+sin(t),x+10,y+2+2*sin(t))
      for(const s of sides)stamp(x-1+s*3,y+5,'###/###')
    }
    shot('wache','Was brummt denn da?',(i,t)=>{
      const x=round(w+5-(w-24)*ease(i/25))
      room(0)
      for(let j=0;j<4;j++)if(21+j*4<x-8)stamp(21+j*4,base-1-j%2,'##/#')
      vacuum(x,i)
      if(i<11){
        stamp(4,base-8,'  ######  #...#/ ########.##.##/###...#########/##########.#.#./ #############')
        stamp(15+i/4,2-i/5,'###/.#/###')
      }else{
        stamp(8,base-10,perched)
        line(8,base-5,4,base-6+sin(t*3))
        if(i>14)stamp(18,1+sin(t*3),'##/##/##/../##')
      }
    })
    shot('sprung','Angriff aus dem Hinterhalt',(i,t)=>{
      const q=ease((i-5)/16),x=round(29+5*ease(i/27))
      room(0);vacuum(x,i)
      if(i<7){
        stamp(9,base-10+(i%3),perched)
        line(8,base-5,3,base-7+sin(t*4))
      }else if(i<20){
        const u=round(9+(x-12)*q),y=base-9-round(sin(q*PI))
        stamp(u,y,'          #...#/          ##.##/ ###########.###/###############/ ###########')
        line(u+2,y+4,u-3,y+6);line(u+10,y+4,u+15,y+5)
        line(u,y+3,u-6,y+2+sin(t*2))
      }else{
        passenger(x,t*2)
        if(i<25)spark(x-10,base-5,1+(i%3))
      }
    },7)
    shot('ritt','Freie Fahrt fürs Sofatier',(i,t)=>{
      const x=round(34-14*ease(i/18)),pan=round(2.6*i)
      room(pan)
      for(let u=x-6;u<=x+9;u++)for(let y=0;y<base-3;y++)dot(u,y,0)
      for(let j=0;j<4;j++){
        const u=x-12-(3*i+j*4)%18,y=2*j+2
        line(u,y,u+1+j%2,y)
      }
      vacuum(x,i);passenger(x,t*3)
      if(i>=16){
        const u=round(w+3-10*ease((i-16)/8))
        stamp(u-4,base-3,'  ## # / #####.#/########/ #   #')
        line(u-4,base-2,u-7,base-3+sin(4*t))
      }
    },7)
    shot('schlaf','Die Maus darf mit',(i,t)=>{
      const x=c-2
      vacuum(x,i)
      if(i<9)passenger(x,t)
      else{
        stamp(x-2,base-8+round(.5+.5*sin(2*t)),' ##### #...#/#######.#.##/###########/######.#.#./ ##########')
        stamp(x+6+i*.3,3-i*.13,'###/.#/###')
      }
      // The mouse climbs aboard instead of running away.
      const q=ease(i/17),u=round(w-7-(w-x+1)*q),y=base-3-round(q*4+5*sin(PI*q))
      stamp(u,y,' # ##/###.#/#####/#  #')
      line(u,y+2,u-5,y+1+sin(t*3))
      if(i>18){
        stamp(x-19,base-10,'.#.#./#####/.###./..#')
        spark(w-6,base-4,1+i%2)
      }
    })
  })

  // The coffee machine takes RFC 2324, section 2.3.2, very literally.
  comedy('Robotik','Fehler 418','teekanne',({w,c,base,shot,stamp,dot,line,spark,title,ease})=>{
    function bot(x,i,mood=0){
      const y=base-8
      line(x,y,x+sin(i*.7),0)
      stamp(x-6,y,' ########### /##.........##/##.........##/##.........##/##.........##/##.........##/ ########### /   ##...##   /  ###...###')
      for(const s of sides){
        const u=x+3*s
        line(x+6*s,y+2,x+7*s,y+4)
        line(x+7*s,y+4,x+9*s,y+4+sin(i*.6+s))
        if(mood===1)stamp(u-1,y+1,'#.#/.#./#.#')
        else if(i%11===5)line(u-1,y+2,u+1,y+2)
        else line(u,y+1,u,y+2)
      }
      if(mood===0)line(x-2,y+4,x+2,y+4)
      else if(mood===1)stamp(x-2,y+4,'.###./#...#')
      else stamp(x-2,y+4,'#...#/.###.')
    }
    function cup(x,y){
      stamp(x,y,'########../#......###/#......#.#/#......###/ ######  ')
      line(x-1,y+5,x+10,y+5)
    }
    shot('kaffee','Kaffee, bitte!',(i,t)=>{
      bot(10,i)
      const x=w-15
      title('KAFFEE?'.slice(0,1+floor(i/2)),x,-2,'tiny')
      const u=round(w+4-24*ease(i/16))
      stamp(u,base-4,'#######/#....##/#....##/.####')
      line(u-1,base,u+7,base)
      if(i>12)for(let k=0;k<3;k++)dot(u+10+k*3,base-2+sin(t*2+k))
    })
    shot('start','Brühvorgang läuft',(i,t)=>{
      bot(10,i)
      const x=w-21
      stamp(x,base-8,'###############/##...........##/##...........##/###############')
      for(let j=0;j<min(10,floor(i/1.5));j++)line(x+2+j,base-7,x+2+j,base-6)
      stamp(x+5,base-4,'#####/..#..')
      stamp(x+4,base-2,'########/#....#.#/.#####')
      if(i>15){
        for(let k=0;k<3;k++)spark(x+16+sin(t*4+k),2+3*k,1+(i+k)%2)
        dot(10,base-4+i%2,0)
      }
    })
    shot('fehler','Fehler beim Aufbrühen',(i,t)=>{
      bot(10+round(1.6*sin(t*4)),i,1)
      const u=w-12
      title('418',u,-1)
      line(u-8,base-1,u+8,base-1)
      for(let j=0;j<3;j++){
        const p=(i+3*j)%10
        spark(2+j*8,base-7-p*.45,1+(p<3?1:0))
      }
    })
    shot('tee','Ich bin eine Teekanne!',(i,t)=>{
      const x=12,y=base-9
      if(i<4)bot(x,i,2)
      else{
        stamp(x-6,y,'     ###    /   #######  / ###########/##.........##/#..##...##..#/#...........#/#...#...#...#/##...###...##/ ########### /   #######')
        stamp(x-11,y+2,' #### /##  ##/#    #/#    #/##  ##/ ####')
        const d=round(6*ease((i-3)/6))
        line(x+6,y+6,x+6+d,y+2);line(x+6,y+7,x+7+d,y+2)
        if(i>9){
          line(x+13,y+2,w-15,y+3);line(w-15,y+3,w-15,base-4)
          dot(x+10+sin(2*t),2-i%3)
          if(i>13)title('TEE!',w-9,-3,'tiny')
        }
      }
      cup(w-17,base-5)
      if(i>12){
        for(let j=0;j<min(3,floor((i-12)/3));j++)line(w-16,base-2-j,w-11,base-2-j)
        spark(w-4,base-3,1+Number(i%6<3))
      }
    })
  })

  comedy('Zirkus','Wer zaubert hier?','zauber',({w,c,base,shot,stamp,dot,line,spark,glints,ease,clamp})=>{
    const hare='##   ##/##   ##/ ##### /##.#.##/#######/ #.#.# /  ###  '
    function stage(){
      for(const s of sides){
        const x=s>0?w-1:0
        for(let j=0;j<5;j++)line(x,2*j,x-2*s,2*j)
        for(let j=0;j<6;j++)line(x-4*s,0,x-s*(4-j*.4),5)
        line(x-s*2,5,x-s*4,base)
      }
    }
    function hat(x,y){
      stamp(x-8,y,'#################/   #.........#   /   ###########   /    #########    ')
    }
    function artist(x,y,nod=0){
      stamp(x-5+nod,y,'   #####/   #####/ #########/   ##.##/   #####/    #.#')
      stamp(x-4,y+6,'  ##.## / #######/###.###.#/  ## ##/ ### ###')
    }
    function wand(x,y,u,v,i){
      line(x,y,u,v)
      spark(u,v,1+Number(i%4<2))
    }
    shot('zylinder','Der leere Zylinder',(i,t)=>{
      stage();artist(12,base-10,round(sin(t)))
      const x=w-14
      hat(x,base-3)
      const u=round(21+7*ease(i/20)),v=round(2+2*sin(2*t))
      wand(15,base-4,u,v,i)
      if(i>14)for(let j=0;j<6;j++){
        const p=(i-14+j*3)%14/14
        dot(x+6*cos(j*2)*p,base-4-5*p)
      }
    })
    shot('hase','Hase klaut den Zauberstab',(i,t)=>{
      const x=w-14,y=base-3-round(7*ease(i/12)),grab=ease((i-12)/9)
      stage();artist(12,base-10,-round(grab))
      stamp(x-3,y,hare)
      const u=15+11*grab,v=base-4-2*grab
      wand(u,v,x-4-7*grab,2+sin(t),i)
      if(i>=10){
        line(x-2,base-5,u,v)
        stamp(u-1,v,'###/###')
      }
      hat(x,base-3)
      if(i>20)stamp(16,1,'##/##/##/../##')
    })
    shot('klein','Ein Spruch zu viel',(i,t)=>{
      const x=w-14,p=ease((i-2)/8),q=clamp((i-10)/11)
      stage()
      if(i<11)artist(11,base-10)
      else if(i<16)stamp(8,base-7,'  ###/ #####/  #.#/  ###/###.##/  ###/  #.#/.##.##')
      else if(i<21)stamp(9,base-4,' ###/#####/  # / ###/ #.#')
      stamp(x-3,base-10,hare)
      hat(x,base-3)
      wand(x-5,base-5,x-11,base-9+3*p,i)
      if(i<12)spark(x-11-p*(x-22),base-6,i>7?3:2)
      if(i>=9&&i<24)for(let j=0;j<10;j++){
        const a=t+j*PI/5
        spark(11+(2+q*7)*cos(a),base-5+(2+q*3)*sin(a),j%4===0?2:1)
      }
      if(i>=21)stamp(10,base-2,'###/.#./###')
    })
    shot('zugabe','Der Hase zieht den Meister',(i,t)=>{
      stage();glints(i)
      const x=c-7,y=base-3-round(7*ease((i-4)/13))
      stamp(c+4,base-10+sin(2*t),hare)
      stamp(c+4,base-4,'######/##..##/##..##/##..##/###.###')
      // The former assistant lifts a miniature, still top-hatted conjurer.
      stamp(x-3,y,'  ### /  ### / #####/  #.# /  ### /  ### /  # # ')
      for(const s of sides)line(x,y+5,x+4*s,y+4+sin(t*3))
      line(c+4,base-5,x+2,y)
      stamp(x+1,y,'##/##')
      hat(x,base-3)
      if(i>17)wand(x-3,y+4,x-7,y+1,i)
    })
  })

  comedy('Food & Drinks','Toast im Orbit','toast',({w,c,base,shot,stamp,dot,line,spark,glints,ease,clamp})=>{
    const toast=' ####### /##.....##/#.......#/ #..#..# / #....## / #.....# / ####### '
    function clouds(i){
      for(const [x,y,j] of [[4,3,7],[w-13,1,1],[9,9,13],[w-7,6,9]]){
        const v=(y+i+j)%18-4
        stamp(x,v,'   ### / #######/#########')
      }
    }
    shot('feder','Feder auf Stufe zehn',(i,t)=>{
      const x=c+round(i>10&&i<20?sin(t*7):0),y=base-5
      const d=round(4*ease(i/7)-15*clamp((i-18)/9)**2)
      stamp(x-4,y-5+d,toast)
      stamp(x-9,y,'  ##############  / #..............# /##..########....##/#.............#..#/##################/ ##            ## ')
      line(x+8,y+1+max(0,min(2,d)),x+12,y+1+max(0,min(2,d)))
      if(i<18)line(x+11,y+min(2,d),x+11,y+2+min(2,d))
      // Side dial hits the mechanical stop.
      stamp(1,base-6,'..###../.#...#./#.....#/#.....#/#.....#/.#...#./..###..')
      const a=PI*(1+ease(i/15))
      line(4,base-3,4+2*cos(a),base-3+2*sin(a))
      if(i>16)for(const s of sides){
        const q=(i-17)%6
        line(x+6*s,3,x+(7+q)*s,1)
        spark(x+13*s,5,1+(i%2))
      }
    })
    shot('flug','Durch die Wolkendecke',(i,t)=>{
      const x=c-4+round(2*sin(t)),y=base-9+round(7*(1-ease(i/7)))
      if(i<15)clouds(i)
      if(i>9)for(let j=0;j<12;j++){
        const u=(j*19)%w
        if(abs(u-c)>8)spark(u,(i+j*7)%13,1+Number(i%6===j))
      }
      stamp(x,y,toast)
      for(let j=0;j<3;j++){
        const u=x+2+j*2
        line(u,y+7,u,base-((i+j)%3))
      }
      if(i>=18){
        const v=base+12-i
        stamp(w-11,v,'.####/##/##/##...#/.####')
      }
    },7)
    shot('erde','Einmal um die Erde',(i,t)=>{
      const planet=()=>{
        stamp(c-6,base-10,'    #####   /  ######### / ###..###### / #....##..## /##..####...##/###...##..###/####..#######/ ##..######. / ###.##...## /  ######### /    #####')
      }
      const a=2*PI*i/27+PI/2,x=round(c+15*cos(a)),y=round(5+3*sin(a))
      glints(i)
      for(let k=1;k<=8;k++)dot(c+15*cos(a-k*.16),5+3*sin(a-k*.16))
      if(sin(a)>0)planet()
      stamp(x-3,y-2,' ##### /#.....#/ #.#.# / #...# / ##### ')
      if(sin(a)<=0)planet()
      if(i>=22)for(let j=0;j<4;j++)dot(x-6-j,y-1+j%2)
    })
    shot('napf','Frühstück frei Haus',(i,t)=>{
      const x=c-11,y=base-9
      stamp(x,y,'  #######/ ##.######/###.###.###/###.###########/###.########..##/##..#######/ #.######/  ########/  #########/  ##########')
      const jaw=round(3*sin(PI*clamp((i-6)/12)))
      line(x+6,y+5,x+15,y+5+jaw)
      line(x+7,y+6,x+15,y+6+jaw)
      if(i<16){
        const q=ease(i/16)
        stamp(w-11-round((w-c-10)*q),-5+round(7*q),toast)
      }else if(i<23){
        for(let j=0;j<6;j++){
          const q=(i-16)/7
          dot(x+15+q*(j+5),5+q*j-4*sin(PI*q))
        }
      }else{
        stamp(w-12,2+sin(t*3),' ## ## /#######/#######/ ##### /  ###  /   #')
        line(x+6,y+2,x+7,y+2)
        stamp(x+10,y+6,'###/###/##')
      }
      line(x-6,base,x+11,base)
      line(x,y+3,x-1,y+5+sin(t*3))
    })
  })

  comedy('Hafen','Wer angelt wen?','biss',({w,c,base,shot,stamp,dot,line,spark,ease,clamp})=>{
    const cap=' #####/#######'
    const pizza='#########/ ####### /  #.###  /   ###   /    #    '
    function pier(t){
      line(0,base-3,16,base-3)
      for(let x=3;x<17;x+=6)line(x,base-3,x,base)
      for(let x=0;x<w;x++){
        if(sin(x*.89+t)>.1)dot(x,base)
      }
    }
    function angler(x,y,t,withCap){
      stamp(x-2,y,' ### /###.#/ ####/ ####/ #.# / ####')
      if(withCap)stamp(x-4,y-2,cap)
      for(const s of sides)line(x+s,y+5,x+s*(2+sin(t)),y+7)
    }
    function fish(x,y,t){
      stamp(x,y,'        #####/ #  ######.###/ ###########.##/ #  ##########/        ####')
      line(x+3,y+2,x,y+1+sin(t));line(x+3,y+2,x,y+3-sin(t))
    }
    shot('wurf','Nur noch ein letzter Wurf',(i,t)=>{
      pier(t*2);angler(10,base-8,t,true)
      const p=ease(i/12),u=round(11+p*15)
      line(11,base-5,16,base-6);line(16,base-6,u,0)
      const x=u+round(3*sin(t)),y=round(3+5*p)
      line(u,0,x,y)
      stamp(x-1,y-1,'.##/###/.#.')
      const f=w-5-21*ease((i-8)/18)
      stamp(f,base-4+sin(t*2),' ###   #/#.######/ ####  #')
      if(i<14)stamp(w-9,1,'#...#/.#.#./..#')
    })
    shot('ruck','Da zieht einer zurück',(i,t)=>{
      const p=ease((i-5)/16),arc=sin(PI*p)
      pier(2*t)
      const x=round(10+28*p),y=base-8+round(6*p*p-3*arc)
      if(i<21){
        angler(x,y,t*3,i<8)
        line(x,y+3,x+4,y+2+2*sin(3*t))
      }
      const u=round(c-2-17*p)
      fish(u,base-5-3*arc,t*3)
      if(i>=8)stamp(u+6,base-7-3*arc,cap)
      line(u+11,base-3-3*arc,26+4*sin(t*2),0)
      if(i>=19)for(let j=0;j<9;j++){
        const a=clamp((i-19+j%3)/10)
        dot(w-6+(j-4)*2*a,base-1-(j%3+4)*sin(a*PI))
      }
    })
    shot('koeder','Ein Köder mit extra Käse',(i,t)=>{
      pier(t*2)
      const y=base-8+round(.6*sin(2*t))
      fish(1,y,t*3);stamp(7,y-2,cap)
      const q=ease((i-3)/17),x=round(c-5+(w-c-6)*q),v=base-7-round(3*sin(PI*q))+2*q
      line(13,y+3,23,0)
      line(23,0,x,v)
      stamp(x-4,v,pizza)
      if(i>=19){
        const u=w-8
        stamp(u,base-4,' ### /#####/##.##/ ### ')
        spark(u-2,2,1+i%2)
      }
    })
    shot('fang','Der Angler zappelt',(i,t)=>{
      const q=ease(i/13),x=c+10+round(3*sin(t*2)),y=base-3-round(q*6)
      pier(2*t)
      fish(1,base-8,t*3);stamp(7,base-10,cap)
      line(13,base-5,c-1,0);line(c-1,0,x,0);line(x,0,x,y)
      angler(x,y+1,t*3,false)
      for(const s of sides)line(x+s,y+4,x+5*s,y+3+2*sin(t*3+s*2))
      stamp(x-6,y-1,'#####/ ###/  #')
      if(i>14){
        stamp(c-5,2,' # # /#####/ ### /  #')
        spark(w-4,base-5,1+Number(i%7<3))
      }
    })
  })

  comedy('Dinosaurier','Gesundheit, Rex!','niesen',({w,c,base,shot,stamp,dot,line,spark,title,ease,clamp})=>{
    const plume='    ###/  #### #/ ###.#/##'
    function palm(x,y,t,leaves=true){
      line(x,y,x-1,base);line(x+1,y,x+1,base)
      dot(x-1,y+3,0)
      if(!leaves)return
      for(const s of sides){
        const v=round(sin(t+s))
        line(x,y,x+4*s,y-2+v);line(x+4*s,y-2+v,x+7*s,y+v)
        line(x,y,x+5*s,y+v);line(x+5*s,y+v,x+6*s,y+2+v)
        line(x,y,x+2*s,y-3)
      }
    }
    function rex(x,y,gape,blink){
      stamp(x,y,'    ##########/  ##############/ ####.########.##/###############/#########.#.#.#/#######/######/######/#######/#######/########')
      if(blink)line(x+4,y+2,x+6,y+2)
      for(let j=0;j<11;j++){
        const v=y+5+round(gape*j/10)
        dot(x+5+j,v)
        if(j<9)dot(x+5+j,v+1)
        if(j%2)dot(x+5+j,v-1)
      }
      line(x+6,y+8,x+9,y+8);dot(x+9,y+9)
    }
    shot('feder','Vorsicht, es kitzelt!',(i,t)=>{
      palm(w-6,4,t)
      rex(1,base-10,1+.6*sin(2*t),i===8||i>23)
      const p=ease(i/24)
      stamp(w-16-(w-33)*p,1+round(1.5*sin(2*t)*(1-p)),plume)
      if(i>18){
        spark(19,5,1+Number(i%4<2))
        dot(19,6+i%3)
      }
    })
    shot('luft','Haaa …',(i,t)=>{
      const x=2+round(2*cos(3*t)),q=ease(i/20)
      rex(x,base-10,1+3*q,true)
      title('HA'.padEnd(2+floor(3*q),'A'),w-13,-2,'tiny')
      for(let j=0;j<4;j++){
        const u=18+(23-i*2+j*7+48)%23
        line(u,6+j%2*2,u+2,6+j%2*2)
      }
      stamp(x+15+sin(4*t),4+sin(3*t),plume)
    })
    shot('hatschi','… tschiii!',(i,t)=>{
      const q=clamp((i-3)/13)
      rex(1+round(3*sin(PI*q)),base-10,4-3*ease((i-16)/8),i<20)
      for(let j=0;j<2;j++){
        const x=w-18+j*11,p=ease((i-j*4-7)/9)
        palm(x,4,t,p===0)
        if(p>0)for(let k=0;k<4;k++){
          const u=x+(8+k*3)*p,v=4+(k-2)*1.6+sin(t*3+k)
          line(u,v,u+2,v+2*sin(t*3+k))
        }
      }
      if(i<18)for(let k=0;k<8;k++){
        const u=17+round((k*5+i*3)%23*q),v=5+round((k-4)*q)
        line(u,v,u+2+Number(i%3===0),v)
      }
      if(i>15)for(let j=0;j<3;j++)dot(w-11+j*3,base-2+sin(t+j))
    },7)
    shot('frisur','Rex trägt jetzt Palme',(i,t)=>{
      const x=7+round(1.5*sin(t))
      palm(w-7,4,t,false)
      rex(x,base-7,i<14?2:0,i===15)
      const q=ease(i/15)
      for(let j=0;j<5;j++){
        const u=w-11+round((x+5-w+11)*q),v=round(2+sin(t*2+j))
        const s=j%2?1:-1,d=j===4?0:s*(4+floor(j/2)*3)
        line(u,3,u+d,v-1+j%2)
        line(u+d,v-1+j%2,u+d+s*3,v+1+j%2)
      }
      if(i>14){
        spark(3,4,1+i%3);spark(w-13,5,1+(i+1)%3)
        // The last leaf lands like a moustache under the nose.
        stamp(x+12,base-4,'##.##/#   #')
        dot(x+5,base-5,0)
      }
    })
  })

  comedy('Wilder Westen','High Noon im Blumenbeet','duell',({w,c,base,shot,stamp,dot,line,spark,ease})=>{
    function cactus(x,y){
      line(x,y,x,base);line(x+1,y,x+1,base)
      for(const s of sides){
        line(x,y+5,x+s*3,y+5)
        line(x+s*3,y+5,x+s*3,y+2+s)
      }
    }
    function cowboy(x,s,arm,nod=0){
      const y=base-10
      stamp(x-5+nod,y,'   ##### /   ##### /###########/   ##### /   ##### /    ###')
      dot(x+s+nod,y+3,0)
      stamp(x-3,y+5,'  ### / ##### /##.#.##/  # # / #   # /##   ##')
      const u=x+s*(3+round(4*arm)),v=base-3-round(2*arm)
      line(x+s,y+6,u,v)
      line(x-2*s,y+6,x-4*s,y+7)
      if(arm>.5){
        line(u,v,u+4*s,v)
        line(u+s,v,u+s,v+2)
        dot(u+3*s,v-1)
      }
    }
    function faceoff(arm,t){
      cowboy(6,1,arm,round(.6*sin(t)))
      cowboy(w-7,-1,arm,-round(.6*sin(t)))
    }
    shot('staub','Zwölf Uhr mittags',(i,t)=>{
      const p=ease(i/18)
      cactus(c-8,3)
      stamp(c+3,1,'.###/#####/#####/.###')
      // A rolling tumbleweed passes right between the boots.
      const x=round(w+3-(w+6)*i/27)
      for(let j=0;j<5;j++){
        const a=t*3+j*PI/2.5
        line(x,base-2,x+3*cos(a),base-2+2*sin(a))
      }
      cowboy(6-round(9*(1-p)),1,0);cowboy(w-7+round(9*(1-p)),-1,0)
    })
    shot('blick','Keiner blinzelt',(i,t)=>{
      // Extreme close-up, one narrow eye under each brim.
      for(const s of sides){
        const x=c+11*s,y=1+round(.6*cos(t*2+s))
        stamp(x-10,y,'    ############    /    ############    / ################## /####################')
        const blink=(i===21||i===22)&&s>0
        for(let j=-5;j<=5;j++){
          dot(x+j,y+5+round(j*s*.16))
          dot(x+j,y+8-round(j*j*.05))
        }
        const u=x-round(2*s*ease(i/10))
        if(blink)line(x-4,y+7,x+4,y+7)
        else{
          line(u,y+5,u,y+8);line(u-1,y+5,u-1,y+8)
          dot(u,y+6,0)
        }
        if(i>10&&s<0)stamp(x-9,4+round((i-10)/4),' # /###/ #')
        // A reflection travels along each brim before the quick draw.
        dot(x+s*(i%15-7),y+1,0)
      }
    })
    shot('wasser','Wasser marsch im Wilden Westen',(i,t)=>{
      const q=ease((i-3)/6)
      faceoff(q,t*2)
      if(i>=8)for(const s of sides){
        const x=s>0?18:w-19
        for(let j=0;j<6;j++){
          const p=((i-8+j*4)%19)/19
          if(i-8<p*7)continue
          dot(x+(c-x)*p,base-5-3*sin(p*PI)+4*p*p)
        }
        if(i>19){
          const d=(i-20)/7
          dot(c+4*s*d,base-3*sin(d*PI))
          line(c-2,base,c+2,base)
        }
      }
    })
    shot('rosen','Der Westen blüht auf',(i,t)=>{
      const bloom=ease((i-5)/10)
      faceoff(1-ease(i/10),t)
      for(let j=-1;j<2;j++){
        const x=c+6*j,y=base-round((8-3*abs(j))*bloom)
        line(x,base,x,y)
        if(bloom>.4){
          line(x,base-1,x+2,base-3)
          line(x,base-2,x-2,base-4)
        }
        if(bloom>.72)stamp(x-2,y-2,'  #  / ### /##.##/ ### /  #')
      }
      if(i>=14){
        for(const s of sides)spark(c+9*s,2+sin(t*3+s),1+i%2)
        // The antagonists lift their hats in salute.
        for(const s of sides){
          const x=s>0?6:w-7
          const v=round(2*sin((i-14)*PI/13))
          for(let y=0;y<3;y++)for(let u=-5;u<=5;u++)dot(x+u,y,0)
          stamp(x-5-s*v,base-10-v,'   ##### /   ##### /###########')
          line(x-3*s,base-4,x-5*s,base-8-v)
        }
      }
    })
  })

  comedy('Sport','Die Rache der Kegel','kegel',({w,c,base,shot,stamp,dot,line,title,spark,ease,clamp})=>{
    function ball(x,y,a){
      stamp(x-3,y-3,'  ###  / ##### /#######/#######/#######/ ##### /  ###  ')
      for(let j=0;j<3;j++){
        const k=a+j*PI*2/3
        dot(x+1.6*cos(k),y+1.6*sin(k),0)
      }
    }
    function pin(x,y,eyes=false){
      stamp(x-2,y,' ### / ### /  #  /  #  / ### /#####/#####/#####/ ### ')
      if(eyes){dot(x-1,y+1,0);dot(x+1,y+1,0)}
    }
    function player(x,y,pose){
      stamp(x-1,y,'###/##./.#./###')
      line(x,y+3,x,y+5)
      for(const s of sides){
        line(x,y+5,x+2*s,y+7)
        line(x,y+3,x+2*s,y+3+2*pose)
      }
    }
    shot('anlauf','Noch ein Wurf',(i,t)=>{
      const p=ease(i/14),x=round(9+p*9),y=base-8-round(.6*sin(t*3))
      player(x,y,i<14?1:0)
      const u=round(x-6+11*p+max(0,i-14)*1.5)
      const v=base-2-round(3*(1-p))
      if(i<15)line(x,y+3,u,v)
      else line(x,y+3,x+4,y+1)
      stamp(u-2,v-2,' ### /##.##/#####/#####/ ### ')
      for(let j=0;j<3;j++)stamp(w-12+4*j,base-5-j%2,' # / # / # /###/###')
      line(0,base,w-1,base)
    })
    shot('daneben','Einer bleibt stehen',(i,t)=>{
      const x=-3+round(32*ease(i/18))
      for(let j=0;j<4;j++){
        const u=c-8+6*j,start=7+j*2
        if(i<start)pin(u,base-9)
        else{
          const q=clamp((i-start)/12),a=q*PI*(1.5+j%2)
          const px=u+9*q,py=base-5+q*7-(4+j)*sin(q*PI)
          line(px-3*sin(a),py+3*cos(a),px+3*sin(a),py-3*cos(a))
          stamp(px-2*sin(a)-1,py+2*cos(a)-1,'###/###/###')
          if(q<.4)spark(u,2,i%3+1)
        }
      }
      pin(w-5,base-9,i>16)
      ball(x,base-4,2*t)
      line(0,base,w-1,base)
      if(i>18)stamp(w-11,1,'##/##/##/../##')
    },7)
    shot('retour','Der Kegel holt aus',(i,t)=>{
      const p=ease((i-4)/8),q=clamp((i-13)/14)
      const x=w-5-round(4*p)+round(2*sin(t*2)),y=base-9
      pin(x,y,true)
      const u=round(29-30*q*q)
      line(x-1,y+5,i<16?u+3:x-7,y+3+2*p)
      line(x+1,y+5,x+4,y+4+sin(t*3))
      ball(u,base-4,-t*3*q)
      line(0,base,w-1,base)
      if(i>=14)for(let k=0;k<3;k++){
        const v=base-6+2*k
        line(u+5,v,u+6+3*q,v)
      }
    })
    shot('strike','Alle neune!',(i,t)=>{
      const x=round(w+5-i*2.7)
      line(0,base,w-1,base)
      for(let j=0;j<9;j++){
        const u=c-20+j*5,k=i-(17-2*j)
        if(k<0){
          const y=base-8+sin(t*3+j)
          stamp(u-1,y,'###/###/.#./###/.#./.#./#.#')
          for(const s of sides)line(u,y+3,u+2*s,y+1+sin(t*2+j))
        }else if(k<7){
          const v=base-4+7*(k/7)**2-4*sin(k*PI/7)
          line(u-3,v-1,u+2,v+1)
          stamp(u-2,v-2,'##/##')
          dot(u+3,v)
        }
      }
      if(i<21)ball(x,base-4,-t*4)
      if(i>=20){
        title('ALLE 9!',c,-1)
        for(const s of sides)spark(c+19*s,4+sin(t*3),1+i%3)
      }
    })
  })
  globalThis.comedyStories=films
})()
