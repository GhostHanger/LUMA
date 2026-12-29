// Eight little games told across four cuts. Positions at the ends of shots
// double as starting positions in the next one, including the wraparound run.
(() => {
  const {abs,round,floor,min,sin,cos,PI}=Math
  const both=draw=>{draw(-1);draw(1)}
  const hop=p=>p<=0||p>=1?0:4*p*(1-p)
  const stories=[]
  function game(key,name,direct){
    const movie=shortFilm('g-'+key,'Gaming',kit=>{
      const {dot,stamp,base,line}=kit
      function burst(x,y,age){
        if(age<0||age>5)return
        for(let j=0;j<8;j++){
          const a=j*PI/4
          dot(x+(age*1.6+1)*cos(a),y+(age+1)*sin(a))
        }
      }
      function floorline(a,b,y=base){
        line(a,y,b,y)
        for(let x=a+1;x<b;x+=4)dot(x,y+1)
      }
      function heart(x,y){
        stamp(x-3,y,' ## ## /#######/ ##### /  ###  /   #   ')
      }
      direct({...kit,heart,burst,floorline})
    })
    stories.push(['Gaming',name,movie])
  }

  game('lan','LAN-Party zu dritt',({w,c,base,shot,stamp,dot,line,spark,title,ease,burst})=>{
    const monitor=(x,n)=>{
      const y=base-10
      stamp(x-6,y,'#############/#...........#/#...........#/#...........#/#...........#/#...........#/#...........#/#############/      #      /    #####    /  #########  ')
      if(n)title('P'+n,x+1,y-2,'tiny')
      else stamp(x-2,y+2,'#...#/.#.#./..#../.#.#./#...#')
    }
    const plug=(x,y)=>stamp(x-4,y,'  #### /#####.#/#...###/#####.#/  #### ')
    shot('kabel','Zwei Rechner, ein Kabel',i=>{
      const y=base-3,x=c-4+round(8*ease(i/10))
      line(7,y,x,y);line(c+6,y,w-8,y)
      both(s=>monitor(c+s*15,1+Number(s>0)))
      if(i<11)plug(x,y-2)
      else{
        const p=(i-11)%8
        stamp(c-6+p*2,y-1,'.##./####/.##.')
        if(i>18)title('VS',c+1,-2,'tiny')
        else burst(c,3,i-11)
      }
    })
    shot('lag','Verbindung verloren',i=>{
      const y=base-3,u=ease((i-6)/9),x=c+4-round(8*u)
      line(7,y,x,y);line(c+6,y,w-8,y)
      both(s=>{
        const x=c+s*15
        monitor(x,i<12?1+Number(s>0):0)
        // The unplugged machines lose sync one after the other.
        if(i>=16){
          const row=(i-16+(s<0?0:3))%8
          if(row<6)line(x-5,base-9+row,x+5,base-9+row)
        }
      })
      if(i<6)title('VS',c+1,-2,'tiny')
      if(i>=6){
        plug(x,y-2)
        const v=round(-4+6*hop((i-4)/16))
        stamp(x-2,v,'#####/#####/#####/#.#.#')
      }
      if(i>=15)title('?',c+4,-2,'tiny')
      burst(c+6,y,i-11)
    })
    function mouse(x,y){
      stamp(x-5,y,'  ######## / ##.##..###/###########/ ######### ')
      for(let j=1;j<=9;j++)dot(x-5-j,y+2+sin(j*.8))
    }
    function cat(x,y,blink){
      stamp(x-6,y,'#           #/##         ##/###  ###  ###/#############/###..###..###/#############/#####...#####/ .#########. ')
      if(blink)line(x-3,y+4,x+3,y+4)
      both(s=>{
        line(x+s*4,y+6,x+s*9,y+5)
        line(x+s*4,y+7,x+s*8,y+8)
      })
    }
    shot('maus','Jagd auf die Maus',i=>{
      const x=c-9+round(7*ease(i/12)),y=base-4
      mouse(x,y)
      const u=c+14-round(7*ease(i/11))
      cat(u,0,i===9||i===10)
      const a=u-3-round(8*ease((i-11)/6)),v=y+round(2*hop((i-11)/8))
      line(u-2,y+2,a,v);stamp(a-3,v,'#####/#####/#.#.#')
      burst(x,y,i-17)
      if(i>=21)title('+1',c-12,-2,'tiny')
    })
    shot('gast','Spieler drei',i=>{
      both(s=>monitor(c+s*15,1+Number(s>0)))
      const y=round(10*ease((i-8)/7))
      cat(c,y,i>=4&&i<6)
      if(i>=10){
        const top=round(7*(1-ease((i-10)/6)))
        stamp(c-5,top,'#         #/##       ##/###########/#.........#/#.........#/#.........#/#.........#/#.........#/###########/     #     /   #####   ')
        title('P3',c+1,top,'tiny')
      }
      if(i>=16)both(s=>{
        const phase=(i-16+(s<0?0:3))%9
        spark(c+s*7,base-1-round(6*hop(phase/8)),phase<4?2:1)
      })
    })
  })

  game('run','Speedrun rückwärts',({w,c,base,shot,stamp,line,dot,title,ease,burst,floorline})=>{
    // A sprinter in a pointed hood. Draw the scarf opposite the direction
    // of travel, so the turn is visible before a single step is taken.
    function runner(x,y,i,dir=1,leap=false){
      const step=floor(i/2)%2
      stamp(x-2,y-5,dir>0?'###  / ####/ ##.#/#####/ ### ':'  ###/#### /#.## /#####/ ### ')
      line(x-dir*2,y-2,x-dir*5,y-3+step)
      if(leap){dot(x-2,y);dot(x+1,y);dot(x+2,y-1)}
      else if(step){dot(x-2,y);dot(x+2,y)}
      else {dot(x,y);dot(x+1,y)}
    }
    function course(){
      floorline(0,w-1)
      for(let y=1;y<base;y+=3)stamp(c+1,y,'#####/#.#.#/#####')
      for(let x=c+8;x<w-3;x+=4)stamp(x,base-3,' # / # /###')
    }
    shot('start','Nur in Pfeilrichtung?',i=>{
      course()
      const step=i%7
      runner(6+Number(step===5),base-1-Number(step===2),i)
      const n=floor(i/7)
      if(n<3)title(String(3-n),15,-2+round(2*hop(step/6)),'tiny')
      else stamp(10+round(4*ease(step/6)),2,'    # /     #/#######/     #/    #')
      for(let j=0;j<3;j++)if(i<7*(j+1))stamp(c+9+j*4,1,(i%7===5&&j===n)?'#./.#':'##/##')
    })
    shot('wand','Eine Wand zu viel',i=>{
      course()
      const x=i<10?6+round((c-8)*i/10):c-2-round(9*ease((i-10)/7))
      const y=base-1-round(3*hop((i-4)/9)+2*hop((i-10)/8))
      runner(x,y,i,i<21?1:-1,y<base-1)
      burst(c,4,i-10)
      if(i>=21)stamp(1,1,'  #   / #    /######/ #    /  #   ')
    },7)
    shot('rand','Hinter dem Bildschirmrand',i=>{
      const progress=ease((i-1)/18)
      const u=c-11-round((c+4)*progress)
      const flag=w-8
      floorline(0,w-1)
      for(let y=1;y<base;y+=3)stamp(c+1,y,'#####/#.#.#/#####')
      line(flag,1,flag,base-1)
      if(i<18)stamp(flag+1,1,'##..##/..##../##..##')
      else stamp(flag-6,1,'##..##/..##../##..##')
      for(const x of [u,u+w])runner(x,base-1-round(3*hop((i-9)/12)),i,-1)
      if(i>5&&i<13)both(s=>{for(let y=1;y<base;y+=3)dot(s<0?0:w-1,y+i%2)})
      burst(flag,4,i-15)
    },7)
    shot('bestzeit','Bestzeit aus der falschen Richtung',(i,t)=>{
      const x=6
      runner(x,base-1-round(3*hop((i%14)/13)),i,-1,true)
      line(2,base,11,base)
      title('0:04',c+5,1)
      line(c-5,0,c+4,0);line(c+6,0,c+14,0);dot(c-5,1);dot(c+14,1)
      if(i>5){
        for(let j=0;j<11;j++){
          const u=(i+3*j)%15
          dot(j%2?12+sin(t+j):w-4+2*cos(t+j),u-2)
        }
      }
    })
  })

  game('chest','Die hungrige Truhe',({w,c,base,shot,stamp,line,dot,spark,ease,clamp,heart,floorline})=>{
    function scout(x,i,right=true){
      const y=base-7
      stamp(x-3,y,right?'  ###  / ##### /###..##/###.###/ ####  / #.##  ':'  ###  / ##### /##..###/###.###/  #### /  ##.# ')
      stamp(x-2,y+6,i%4<2?'#...#':' .## ')
      line(x-3,y+1,x-5,y-1+i%2)
    }
    function chest(x,y,gap,i){
      stamp(x-6,y-3,'#############/#.#..###..#.#/#.#...#...#.#/#############')
      stamp(x-6,y-6-gap,'  #########  / ##.......## /#############')
      if(gap){
        for(let j=-5;j<=5;j+=2)dot(x+j,y-4-gap+1)
        if(gap>=2)for(let j=-4;j<=4;j+=2)dot(x+j,y-4)
        line(x-6,y-4-gap,x-6,y-4)
      }
      if(i>=0)both(s=>stamp(x+3*s-1,y-5-gap,'##'))
    }
    function dungeon(i){
      floorline(0,w-1)
      for(let j=0;j<4;j++){
        const x=(6+13*j+w-i%w)%w
        stamp(x,0,'####/   #')
      }
    }
    shot('fund','Stille im Gewölbe',i=>{
      dungeon(0)
      const x=4+round((c-8)*ease(i/21))
      scout(x,i)
      chest(c+10,base-1,0,-1)
      spark(c+14,2,i%8<3?2:1)
      if(i>=21)line(x+2,base-3,c+3,base-4)
    })
    shot('biss','Die Beute beißt zurück',i=>{
      dungeon(0)
      const x=c-4-round(9*ease((i-9)/10))
      scout(x,i,i<16)
      const gape=round(3*hop((i-3)/10)+3*hop((i-13)/12))
      chest(c+10-round(6*ease((i-10)/10)),base-1,gape,i<4?-1:i)
      if(i>=6&&i<16)stamp(x-5,0,'#/#/#/./#')
      if(i>14)for(let j=0;j<3;j++)dot(c+17-j*2,base-2-j)
    })
    shot('flucht','Flucht mit Proviant',i=>{
      dungeon(w-i*2)
      scout(9,i,i>=18)
      const x=c+6+round(3*sin(i*.27)),y=base-1-round(2*abs(sin(i*.5)))
      chest(x,y,i%6<3?0:1,i)
      const u=clamp((i-18)/9)
      if(i>=18)stamp(11+6*u,5-4*hop(u),'##..##/.####./##..##')
      else for(let j=0;j<3;j++)line(x+9,4+j*2,x+11+j,4+j*2)
    },7)
    shot('freund','Ein neuer Begleiter',i=>{
      dungeon(0)
      const x=c+6-round(5*ease((i-15)/9))
      scout(9,i)
      const gap=round(3*hop(i/10))
      chest(x,base-1,gap,i)
      if(i<8)stamp(17+round(i*1.3),5-2*hop(i/7),'##..##/.####./##..##')
      if(i>=10)heart(x+9,4-round(3*ease((i-10)/9)))
      if(i>=16)both(s=>dot(x+9+5*s,2+i%3))
      if(i>=22)line(11,base-3,x-7,base-4)
    })
  })

  game('duo','Koop über dem Abgrund',({w,c,base,shot,stamp,dot,line,spark,title,clamp,ease,burst,floorline,heart})=>{
    const a=c-3,b=c+8
    function tank(x,y,i){
      stamp(x-3,y-6,'   #   / ##### /##...##/#######/ #.#.# / ##### ')
      stamp(x-3,y,i%4<2?' ##.## ':'##...##')
    }
    function pip(x,y,i){
      stamp(x-2,y-3,' # # /##.##/ ### ')
      stamp(x-2,y,i%4<2?' #.# ':'#...#')
    }
    function ravine(gate,pressed){
      floorline(0,a,base-1);floorline(b,w-1,base-1)
      for(let x=a+2;x<b;x+=3)stamp(x-1,base-1,' # /###')
      if(gate>=0){
        const angle=(1-gate)*PI/2
        for(let j=0;j<=10;j++){
          dot(b-j*cos(angle),base-1-8*sin(angle)*j/10)
          if(j%3===0)dot(b-j*cos(angle)+sin(angle),base-8*sin(angle)*j/10)
        }
      }
      const y=base-(pressed?1:2)
      line(w-9,y,w-5,y)
      if(!pressed)line(w-8,y-1,w-6,y-1)
    }
    function board(angle){
      const x=a-6
      stamp(x-1,base-2,' # /###')
      line(x-6,base-3-angle,x+6,base-3+angle)
    }
    shot('versuch','Zwei Schritte fehlen',i=>{
      ravine(0,false)
      tank(5,base-2,i)
      const x=a-5+round(10*hop((i-3)/20)),y=base-2-round(5*hop((i-3)/20))
      pip(x,y,i)
      if(i<8)title('?',a-6,-3,'tiny')
      else if(i>=19)spark(10,2,i<23?2:1)
      if(i>21)board(1)
    })
    shot('hebel','Der Große springt zuerst',i=>{
      ravine(0,false)
      const p=clamp((i-12)/15),angle=1-2*ease((i-12)/4)
      board(angle)
      const x=5+round((a-17)*ease(i/12))
      tank(x,base-2-round(2*hop(i/12)),i)
      const u=a-5+round(4*ease(i/11)+(c-5)*p)
      const y=base-3-round(5*hop(p)+hop(i/10))
      pip(u,y,i)
      if(i>11)burst(a-12,base-3,i-12)
    },7)
    shot('bruecke','Ein Schalter am anderen Ufer',i=>{
      const down=ease((i-4)/16)
      ravine(down,i>=4)
      if(i<8)board(-1)
      tank(a-12+round(9*ease((i-8)/18)),base-2,i)
      pip(w-9+round(2*ease(i/4)),base-(i<4?4:2),i)
      if(i>=4)burst(w-7,base-3,i-4)
      if(i>20)for(let j=0;j<3;j++)dot(a+j*4,base-3-i%2)
    })
    shot('team','Hand drauf!',i=>{
      ravine(1,true)
      const x=a-3+round((b-a+2)*ease(i/16))
      const u=w-7-round(2*ease(i/16)),rise=round(2*hop((i-11)/10))
      tank(x,base-2,i);pip(u,base-2-rise,i)
      if(i>=11){
        line(x+3,base-5,x+5,base-6)
        line(u-2,base-4-rise,x+6,base-6)
        burst(x+5,base-6,i-16)
      }
      if(i>17)heart(c-4,4-round(3*ease((i-17)/8)))
      if(i>21)title('GG',8,-1,'tiny')
    })
  })

  game('race','Fotofinish im Schneckentempo',({w,c,base,shot,stamp,line,dot,spark,ease,clamp,title,burst})=>{
    // Overhead view. The solid and striped cars run in separate lanes until
    // they both reach the same slick. The third competitor never changes lane.
    function car(x,y,striped,angle=0){
      const mask=striped?['#.##....##..','######..####','#######.###.','#.##....##..']:['..###..###..','#####..####.','############','..###..###..']
      for(let j=0;j<4;j++)for(let k=0;k<mask[j].length;k++)if(mask[j][k]==='#'){
        dot(x+(k-6)*cos(angle)-(j-1.5)*sin(angle),y+(k-6)*sin(angle)+(j-1.5)*cos(angle))
      }
    }
    function track(i){
      for(let x=0;x<w;x++)if((x+i)%8<4)dot(x,5)
    }
    function snail(x,y,i){
      stamp(x-4,y-4,'  ###   #.#/ #..##  ## / #.###  ## /  #######  / ######### ')
      if(i%4<2)dot(x-4,y)
    }
    function finish(){
      for(let j=0;j<=base;j++){
        dot(c+7+(j%2),j);dot(c+9+(j%2),j)
      }
    }
    shot('pole','Drei am Start',i=>{
      track(0)
      const dx=round((c+12)*clamp((i-15)/12)**2)
      car(10+dx,2,false);car(10+round(dx*.85),8,true)
      for(let j=0;j<3;j++){
        const x=c+2+j*5
        if(i<16)stamp(x,1,j<=i/5?'###/###/###':'###/#.#/###')
      }
      if(i>14)snail(-2+round((i-14)*.55),base,i)
    },7)
    shot('oel','Öl in der letzten Kurve',i=>{
      track(i*3)
      const x=round(w+3-i*2.35)
      if(i<17)stamp(x-3,3,'  #### /#######/ ##### /###  ##/ #     ')
      else for(let j=0;j<8;j++)dot(c-13+2*j,5+3*sin(j+i*.6))
      const spin=clamp((i-11)/15)
      for(let j=0;j<2;j++){
        const u=(j?2:1)+round((c-4)*ease(i/12)+11*spin)
        const y=j?8:2
        car(u,y+(j?1:-1)*10*spin*spin,j,spin*PI*(j?-2:2))
      }
      burst(c,5,i-12)
    },7)
    shot('ziel','Wer kriecht denn da?',i=>{
      finish()
      const x=round(-1+(c+14)*i/27)
      snail(x,base-1,i)
      for(let j=0;j<4;j++){
        const u=3+6*j,v=1+round(sin(i*.6+j))
        stamp(u,v,'###/.#/#.#')
      }
      if(i>18)burst(c+8,5,i-19)
    })
    shot('sieger','Das langsamste Siegerfoto',i=>{
      const x=c+9
      stamp(x-8,2,'    #######     #.#/   ##.....##    #.#/  ##..####.##   ###/  ##.#...#.##   ###/  ##.#####.##   ## /   ##.....##   ### /   ##############  / ################# ')
      if(i%6<3)line(x-9,9,x-7,9)
      const y=round(-4+4*ease(i/10))
      stamp(x-6,y,'#..#..# /####### / ##### ')
      if(i>=7)title('1.',10)
      if(i>12){
        for(let j=0;j<6;j++)spark([2,4,15,18,c+1,w-2][j],1+(i+j*7)%10,(i+j)%5<2?2:1)
      }
    })
  })

  game('pixel','Der entlaufene Pixel',({w,c,base,shot,stamp,line,dot,spark,ease,clamp,burst})=>{
    const x0=c-10
    function screen(x,missing){
      stamp(x-10,0,' ################### /##.................##/##...###...###.....##/##..#####.#####....##/##..###########....##/##...#########.....##/##....#######......##/##......###........##/#########.###########/       #####         /     #########       ')
      if(missing){
        for(let x1=x+1;x1<=x+2;x1++)for(let y=4;y<=5;y++)dot(x1,y,0)
      }
    }
    function stray(x,y,i){
      stamp(x-1,y,'###/#.#/###')
      if(i>=0)stamp(x-2,y+3,i%4<2?' #.# ':'#...#')
    }
    function needle(x,y){
      stamp(x-7,y-1,' ########     /##......######/ ########     ')
    }
    shot('flimmern','Fehler in der Bildröhre',i=>{
      const glitch=[6,7,13,16,17].includes(i)
      const x=c-round(10*ease((i-13)/13))
      screen(x,i>=16)
      if(glitch)for(let j=0;j<10;j++){
        dot(x-10+j*2,3+i%3,j%2)
        dot(x+10+j,3+i%3)
        dot(x-14+j,7-i%3)
      }
      if(i>=16){
        const p=clamp((i-16)/11)
        stray(x+2+round(16*p),4-round(4*hop(p))+round(3*p),i)
      }
      both(s=>spark(c+s*18,3+2*s,1+Number(i%8===1)))
    })
    shot('ausbruch','Drei Pixel Vorsprung',i=>{
      const x=c+8+round(9*ease(i/20))
      screen(x0-round(24*ease(i/12)),true)
      stray(x,base-3-round(4*hop((i%13)/13)),i)
      const u=-8+round((c+13)*ease((i-4)/23))
      if(i>=6){
        for(let k=0;k<u-5;k++)dot(k,4+2*sin(k*.38-i*.4))
        needle(u,4)
      }
      for(let j=0;j<3;j++)dot((w+7*j-i)%w,base-j%2)
    },7)
    shot('faden','Am seidenen Faden',i=>{
      const p=ease((i-7)/19),u=c+5+round(5*ease(i/7)-22*p)
      const x=u+7,y=4+round(1.6*sin(i*.45))
      needle(u,y)
      for(let j=0;j<u-5;j++)dot(j,y+sin((u-j)*.55))
      stray(i<7?c+17:x,round(7-3*ease(i/7)+2*sin(i*.45)),i)
      if(i>=7){
        for(let j=0;j<9;j++)dot(x+4*cos(j*.7),y+3*sin(j*.7))
        burst(c+17,4,i-7)
      }
      else stamp(w-4,0,'#/#/#/ /#')
    })
    shot('heil','Herz wieder ganz',i=>{
      const x=c-10
      screen(x,i<16)
      const u=c-5+round(11*hop(i/15)-4*ease(i/15))
      if(i<16){
        const y=4-round(3*hop(i/15))
        line(u,y,c+17,5+sin(i))
        stray(u,y,-1)
      }else{
        const r=round((i-16)*.8)
        for(let j=0;j<8;j++)dot(x+1+r*cos(j*PI/4),4+r*sin(j*PI/4))
      }
      if(i>12){
        const y=round(2+sin(i*.6))
        stamp(c+7,y,' ## ## /#######/ ##### /  ###  /   #   ')
        spark(c+17,2,1+Number(i%4<2))
      }
    })
  })

  game('heist','Tortenraub im Schleichmodus',({w,c,base,shot,stamp,line,dot,spark,title,ease,burst,floorline})=>{
    const ground=base-1
    function sneak(x,y,i,duck=false){
      if(duck){
        stamp(x-4,y-2,'    #### / #####..#/###..####')
        dot(x-4-i%2,y)
        return
      }
      stamp(x-3,y-5,'  #### / ######/ ###..#/  #### / ####  ')
      stamp(x-3,y,i%4<2?' ##..##':'  ###  ')
      line(x-2,y-2,x-4,y-3+i%2)
    }
    function cake(x,y,lit,i){
      stamp(x-5,y-5,'   # # #   /   # # #   / ######### /##..#..#.##/ ######### /###########')
      if(lit){
        for(let j=0;j<3;j++)dot(x-2+2*j,y-7+(i+j)%2)
      }
    }
    function sentry(x,dir,i){
      stamp(x-2,base-7,'#####/#####/#.#.#/ ### /#####/ ### ')
      stamp(x-2,base-1,i%4<2?' #.# ':'#...#')
      line(x+dir,base-5,x+dir*4,base-3)
    }
    shot('wache','Unter dem Lichtkegel',i=>{
      const x=w-6,dx=5+round((w-19)*ease(i/25))
      floorline(0,w-1)
      sentry(x,i<9?-1:1,i)
      if(i<11){
        const edge=min(w-1,4+i*3)
        line(x-3,base-4,edge,2);line(x-3,base-4,edge,base-1)
      }
      stamp(3,0,' ####/##/##/ ###')
      for(let j=0;j<3;j++)spark(c-9+j*6,1+j%2,i%8===j?2:1)
      sneak(dx,ground,i,i<10)
    })
    shot('laser','Durch die Lichtschranken',i=>{
      floorline(0,w-1)
      const x=round(2+(w-5)*i/27)
      for(let k=0;k<2;k++){
        const u=c-10+20*k
        stamp(u-2,0,'#####/ ### /  #')
        if(!k)line(u,3,u,base-4)
        else line(u,base-2,u,base-1)
        if(i%5<2)spark(u,k?base-2:base-4,2)
      }
      const lift=round(3*hop((i-12)/14))
      sneak(x,ground-lift,i,x<c-2)
    },7)
    shot('torte','Beute mit Kerzen',i=>{
      floorline(0,w-1)
      const u=c+6,x=4+round((c-8)*ease(i/16))
      const lift=round(ease((i-15)/7))
      stamp(u-7,base-1,'###############')
      cake(u,base-2-lift,i>21,i)
      sneak(x,ground,i)
      if(i>=14)line(x+1,base-3,u-4,base-2-lift)
      if(i>=21)both(s=>spark(u+8*s,2,i%4<2?2:1))
      else if(i<14)stamp(u-9,0,'###/..#/.#./.../.#.')
    })
    shot('alarm','Erwischt zum Geburtstag',i=>{
      floorline(0,w-1)
      const d=round(8*ease(i/8))
      for(const s of [-1,1]){
        const u=c+s*(c+1-d)
        sentry(u,-s,i)
        if(i<14)stamp(u+4*s,0,'#/#/#/./#')
        else{
          stamp(u-2,0,'  #  / ### /#####')
          const v=u-6*s
          line(u,base-4,v,2+round(sin(i)))
        }
      }
      sneak(c-5,ground,i)
      cake(c+4,base-1,i<19,i)
      if(i<13)title('!',c-6,-3,'tiny')
      else for(let j=0;j<11;j++){
        const u=(j*13+1)%w,v=((i-13)+j*3)%14
        if(abs(u-c)>8||v<4)dot(u+sin(j+i*.45),v-1)
      }
      burst(c+4,3,i-19)
    })
  })

  game('egg','Das Ei aus dem All',({w,c,base,shot,stamp,line,dot,spark,ease,clamp,burst,heart})=>{
    function sky(i){
      for(let j=0;j<11;j++){
        const x=(w*7+17*j-i*(j%2+1))%w
        const y=(7*j+2)%base
        dot(x,y)
        if((i+j)%19===0)dot(x+1,y)
      }
    }
    function fighter(x,y,i){
      stamp(x-7,y-3,'###            / ###    ####   /  ######..###  /  #############/  ###########  / ###           /###            ')
      line(x-7,y,x-9-i%3,y)
      if(i%3!==1)dot(x-11,y)
    }
    function egg(x,y){
      stamp(x-4,y-4,'   ###   /  ##.##  / #.##### / ##.#### /###..####/####..###/#########/ ##.#### /  #####  ')
    }
    function chick(x,y,i){
      stamp(x-4,y,'   ## #  /  ###### / ##.##.##/ ########/  ##..## /  ###### ')
      if(i%17===0)line(x-2,y+2,x+3,y+2)
      both(s=>{
        const u=x+s*(6+i%2),v=y+2+round(sin(i*.65)*2)
        line(x+s*2,y+4,u,v);line(x+s*2,y+5,u,v+1)
      })
    }
    shot('kontakt','Unbekanntes Flugobjekt',i=>{
      sky(i)
      const x=round(w+6-(c-1)*ease(i/24)),y=5+round(2*sin(i*.25))
      fighter(4+round(9*ease(i/10)),5+round(1.5*cos(i*.4)),i)
      for(let j=0;j<3;j++)line(x+4,y-2+j*2,x+8+(i+j)%4,y-2+j*2)
      egg(x,y)
      if(i>19)both(s=>{line(x+6*s,2,x+6*s,8);line(x+6*s,2,x+4*s,2)})
    })
    shot('fang','Im Fangstrahl',i=>{
      sky(i+28)
      fighter(13,5,i)
      const x=c+7-round(4*ease(i/24))
      if(i>3){
        const end=min(x,21+round((i-3)*2))
        both(s=>{
          line(20,5,end,5+4*s)
          for(let k=0;k<3;k++)dot(20+(i+k*4)%10,5+s*(2+k%2))
        })
      }
      egg(x,5+round(sin(i*.8)))
      if(i>19)burst(x,4,i-20)
    })
    shot('schale','Risse in der Hülle',i=>{
      sky(i+56)
      const x=c+round(1.4*sin(i*2)*(1-clamp(i/15)))
      const d=round(11*ease((i-12)/11))
      if(i<13){
        egg(x,5)
        for(let j=0;j<i*.75;j++)dot(x-1+(j%3),2+j,0)
      }else{
        stamp(x-4,1-d,'   ###   /  ##.##  / #.##### / ##.#### /##  ## ##')
        chick(x,5-round(4*ease((i-12)/9)),i)
        stamp(x-5,6,'#..##..##.#/###########/ ######### /  #######  /   #####   ')
        burst(x,4,i-13)
      }
      both(s=>spark(c+s*12,4+(i%6),1+Number(i%6===1)))
    })
    shot('staffel','Das neue Staffelmitglied',i=>{
      sky(i+84)
      const p=ease(i/17),x=c+round(10*p)
      fighter(-5+round(18*p),5+round(2*sin(i*.3)),i)
      chick(x,1+round(2*abs(sin(i*.3))),i)
      if(i<7)stamp(c-5,6+i,'#..##..##.#/###########/ ######### /  #######  ')
      if(i>=15)heart(c+2,round(4-3*ease((i-15)/9)))
    })
  })

  globalThis.gameStories=stories
})()
