// Historic events, told in four shots each. Dimensions refer to the badge, not the preview.
(() => {
  const {min,max,abs,round,floor,sin,cos,PI}=Math
  const sides=[-1,1]
  function circle(dot,x,y,r){
    for(let k=0;k<40;k++)dot(x+r*cos(k*PI/20),y+r*sin(k*PI/20))
  }

  // Nürnberg to Fürth, 7 December 1835. The clock advances nine minutes.
  // https://dbmuseum.de/nuernberg/fahrzeuge/adler
  const adler=shortFilm('adler','Eisenbahn',({w,c,base,shot,stamp,dot,line,title,ease})=>{
    function station(name,minutes,nose){
      const a=minutes*PI/30
      circle(dot,5,4,4)
      line(5,4,3,4);line(5,4,5+3*sin(a),4-3*cos(a))
      title(name,c+5,0,'tiny')
      for(let d=0;d<9;d++)stamp(nose-d*7-5,base-1,'######/.#..#.')
    }
    function engine(x,y,i){
      stamp(x-3,y-3,'    ###/     #/ #.###/ ######/###.###')
      for(let j=0;j<4;j++){
        const d=(i+3*j)%12
        if(d>0)dot(x+1-d,y-4-floor(d/5)-round(sin(d+j)))
      }
      stamp(x-9,y-1,' ####/#####/#...#')
    }
    shot('uhr','Nürnberg um neun',i=>{
      station('NÜRNBERG',-16+16*ease(i/16),round(w*ease((i-8)/19)))
    })
    shot('dampf','Der Adler fährt an',i=>{
      const p=i/27,x=c-14+round(10*p*p),y=base-8
      for(let j=0;j<8;j++){
        const d=(i+j*3)%23
        dot(x+13-d,y-1-sin(d*.26)*1.3)
        if(d>6&&j%2)dot(x+12-d,y-sin(d*.26)*1.3)
      }
      stamp(x,y,'             ####/  ##          ##/  ##    ##    ##/  ##############/  ##.##.....#####/##################/ ##     ###    ##/#..#   #...#  #..#/ ##     ###    ##')
      stamp(x-12,y+4,'     ## ##/.######### /###########/ ##  ##    / ##  ##    ')
      const a=i*i*.014
      line(x+9,y+7,x+9+2*cos(a),y+7+sin(a))
      line(x+9+2*cos(a),y+7+sin(a),x+14,y+6)
      for(let k=0;k<w;k++)if((k+round(i*i/16))%5<3)dot(k,base)
    })
    shot('wagen','Neun Wagen über Land',i=>{
      // Move two columns per frame. A step larger than half a carriage
      // makes the repeating wheels look as if the train ran backwards.
      const x=18+2*i
      stamp(3,0,'  # / ###/  # / ###/#####/  #')
      stamp(w-12,0,' # /###/###/#######/#.#..#./#######')
      line(0,base,w-1,base)
      engine(x,base-2,i)
      for(let k=0;k<9;k++){
        const u=x-16-k*6
        stamp(u,base-4,k%3===1?'#.#.#/#####/#####/#...#':'#####/#.#.#/#####/#...#')
        dot(u+5,base-2)
        if(k===8)line(u-1,base-4,u-1,base-2)
      }
    },7)
    shot('ankunft','Neun Minuten bis Fürth',i=>{
      station('FÜRTH',9*ease(i/18),round(w*ease(i/26)))
      for(const x of [13,w-5]){
        line(x,2,x,8);line(x-1,8,x+1,8)
      }
    })
  })

  // The LZ 1 emerged from a floating shed. Two engine cars hung beneath
  // its long, finless envelope. https://www.zeppelin-museum.de/presse/neuer-zeppelin-kalender-2025
  const zeppelin=shortFilm('manzell','Fliegerei',({w,c,base,shot,stamp,dot,line,title,ease})=>{
    function water(i){
      for(let u=0;u<w;u++)if(sin(.89*u+i*.45)>.1)dot(u,base)
    }
    function hull(x,y,i){
      stamp(x,y,'    ######################   /  ####..................#### /##############################/  ########################## /    ######################   /      #.#............#.#     /     #####..........#####    ')
      for(const d of [6,21]){
        dot(x+d+1,y+3,0)
        const r=i%4<2?1:0
        line(x+d+4,y+5-r,x+d+4,y+5+r)
      }
    }
    function boat(x,y){
      stamp(x-3,y-4,'   #/  ##/ ###/#######/ #####')
    }
    shot('halle','Die Halle in der Bucht von Manzell',i=>{
      const d=round(34*ease(i/27)),door=c+2-d
      water(i)
      hull(c-18-round(5*d/34),base-7,i)
      for(let y=0;y<base;y++)for(let x=0;x<=door;x++)dot(x,y,0)
      line(door-27,0,door,0);line(door-27,1,door,1)
      for(let x=door-27;x<=door;x+=3)line(x,2,x,base-1)
      line(door-28,base-1,door+1,base-1)
      boat(w-6-round(2*sin(i*.27)),base-1)
    })
    shot('start','Zwei Gondeln heben ab',i=>{
      water(28+i)
      const p=ease(i/27),x=round(c-23+8*p)
      hull(x,round((base-7)*(1-p)),i)
      boat(w-8+round(11*p),base-1)
      const s=round(-4+10*p)
      boat(s,base-1)
    })
    shot('see','An Bord von LZ 1',i=>{
      // Cut in close. The car propellers spin on shafts outside the hull.
      const x=c-25+round(2*sin(i*.22))
      for(let y=0;y<6;y++)line(x+(y-2)**2*.43,y,x+49-(y-2)**2*.43,y)
      for(let u=16;u<34;u++)for(let y=0;y<5;y++)dot(x+u,y,0)
      title('LZ 1',x+25,-3,'tiny')
      for(const s of sides){
        const u=x+25+s*13
        line(u-2,5,u-2,8);line(u+2,5,u+2,8)
        stamp(u-4,8,'#########/.##.#.##.')
        const a=i*1.1+s,v=u+5*s
        line(v-2*cos(a),8-2*sin(a),v+2*cos(a),8+2*sin(a))
      }
      if(base===11)water(i+56)
    })
    shot('rueckkehr','Zurück auf dem Wasser',i=>{
      water(i+84)
      const p=ease(i/21),x=c-15+round(2*sin(i*.15))
      hull(x,round((base-7)*p),i)
      if(i>=16)for(const d of [6,21])for(const s of sides){
        const q=(i-16)/12
        dot(x+d+s*(3+q*6),base-1-2*sin(q*PI))
      }
      if(i>=18){
        for(const s of sides)for(let k=1;k<=3;k++)dot(c+s*(15+k),base-1-round(sin(i+k)))
      }
    })
  })

  // The inaugural Le Mans race was a mass start in wet weather.
  // https://www.24h-lemans.com/en/news/will-anyone-ever-reach-400-laps-at-the-24-hours-of-le-mans-58558
  const mans=shortFilm('lemans','Motorsport',({w,c,base,shot,stamp,dot,line,title})=>{
    function rain(i){
      for(let j=0;j<15;j++){
        const x=(j*13+2*w-i*2)%w,y=(j*7+2*i)%13
        line(x,y,x-1,y+1)
      }
    }
    function car(x,y){
      stamp(x,y,'    #.#   /###.##### /##########/.##....##.')
    }
    shot('start','33 Wagen am Start',i=>{
      const d=round(40*(max(0,i-8)/19)**2)
      title('16:00',c,-3,'tiny')
      for(let j=0;j<6;j++)car(3+j*15+d-36,base-4)
      for(let k=0;k<w;k++)if((k+i)%7<4)dot(k,base)
      for(const s of sides){
        const x=c+s*14
        line(x,0,x,5)
        for(let j=1;j<=5;j++){
          const y=round(.5+.5*sin(i*.7+j*.8))
          dot(x+j*s,y);dot(x+j*s,y+1)
        }
      }
    })
    shot('regen','Regen auf der Windschutzscheibe',i=>{
      const bend=round(6*sin(i*.22))
      for(const s of sides){
        line(c+2*s+bend,3,c+18*s,base)
        for(let j=0;j<4;j++){
          const q=((i+j*7)%28/28)**2
          const x=c+s*(5+19*q)+bend*(1-q)
          line(x,3+6*q,x,2+3*q)
        }
      }
      rain(i)
      const x=c+round(14*cos(i*.31)),y=1+3*cos(i*.31)**2
      line(c,base,x,y);line(c+1,base,x+1,y)
      line(1,base,w-2,base)
    },7)
    shot('nacht','Nummer 9 bei Nacht',i=>{
      const x=c-15+round(2*sin(i*.2))
      rain(i+28)
      stamp(x,base-10,'           ##/           ##/  ###......##/ ####.#######.######/#######...###########/#######.#.############/#######...###########.#/#########.##############/..###.#...######.####../.#...#..........#....#./..###............####..')
      for(const d of [3,18])dot(x+d+i%2,base-1)
      for(const d of [0,1])line(x+23,base-4,w-1,base-4+(d?3:-2)+sin(i*.5))
      for(let k=0;k<4;k++)dot(x-2-k,base-(i+k)%3)
    },7)
    shot('ziel','128 Runden später',i=>{
      const x=w-9
      line(x,0,x,base)
      for(let u=0;u<8;u++)for(let y=0;y<5;y++)if((floor(u/2)+floor(y/2))%2===0)
        dot(x+u,y+.5+.5*sin(i*.65+u*.44))
      line(0,base,w-1,base)
      car(round((w+12)*i/24)-10,base-4)
      if(i<14)title('128',c-4,-3,'tiny')
      else title('RUNDEN',c-4,-3,'tiny')
    })
  })

  // Three little chutes, chocolate and the wing waggle over Tempelhof.
  // https://www.af.mil/News/Article-Display/Article/1634294/candy-bomber-delivered-chocolate-hope-to-berlin/
  const candy=shortFilm('luftbruecke','Stadtleben',({w,c,base,shot,stamp,dot,line,spark,ease})=>{
    function chute(x,y,spread){
      const r=round(4*spread)
      line(x-r,y+2,x+r,y+2)
      line(x-r+1,y+1,x+r-1,y+1)
      if(r>=2)line(x-r+2,y,x+r-2,y)
      for(const s of sides)line(x+s*r,y+2,x+s,y+5)
      stamp(x-1,y+5,'###/###')
    }
    function parcel(x,y){
      stamp(x-4,y,'###...###/#.#...#.#/#########/#..###..#/#########')
    }
    shot('schokolade','Schokolade am Taschentuch',i=>{
      const p=ease(i/22),y=base-4
      for(const s of sides){
        const x=c+s*round(16-12*p)
        if(i<16)stamp(x-4,y,'#########/#.#.#.#.#/#########/#.#.#.#.#/#########')
        const d=round(10*p)
        line(c+10*s,2,c+s*(10-d*.7),2+round(p*5))
        line(c+10*s,2,c+s*4,0)
      }
      line(c-4,0,c+4,0)
      for(let j=-1;j<=1;j++)line(c+j*4,0,c+j*7,2)
      line(c-10,2,c+10,2)
      if(i>=16)parcel(c,y)
      if(i>=20)sides.forEach(s=>spark(c+s*14,7,1+(i-20)%3))
    })
    shot('fluegel','Ein Wackeln mit den Flügeln',i=>{
      const slope=.19*sin(i*.5)*sin(i*PI/27)
      const reach=round(10+10*ease(i/20))
      for(const s of sides){
        const x=c+reach*s,y=5+s*reach*slope
        line(c,5,x,y);line(c,6,x,round(y))
        for(const f of [.38,.72]){
          const u=c+s*round(f*reach),v=round(6+s*reach*f*slope)
          stamp(u-1,v-1,'###/###/.#.')
          const a=i*1.1+f
          line(u-2*cos(a),v-2*sin(a),u+2*cos(a),v+2*sin(a))
        }
      }
      line(c,0,c,4);line(c-5,2,c+5,2)
      stamp(c-3,3,'.#####./##.#.##/#.....#/#######/.#####./..###..')
      for(let j=0;j<w;j++)if((j+i)%7<3)dot(j,base)
    })
    shot('abwurf','Drei kleine Fallschirme',i=>{
      const x=-15+round(i*(w+24)/27)
      stamp(x,0,'##           /###            ### /####################/ ....##########....')
      for(let j=0;j<3;j++){
        const d=i-6-5*j
        if(d<0)continue
        const u=c+(j-1)*12+round(sin(d*.4))
        if(d<3)stamp(u,4+round(d*.5),'##/##')
        else chute(u,-3+round(d*.26),ease((d-2)/6))
      }
      for(let u=0;u<w;u++)if(u%7<2)dot(u,base)
    })
    shot('kinder','Ein Dank aus Berlin',i=>{
      for(let j=0;j<3;j++){
        const x=c+(j-1)*12,d=i+21-j*5,y=base-5-round(abs(sin(i*.5+j)))
        if(i<11)chute(x+round(sin(.4*d)),-3+round(d*.26),1)
        if(i>=8){
          stamp(x-2,y,'.###./.#.#./..#../.###./..#../.#.#.')
          for(const s of sides)line(x,y+3,x+3*s,y+1+sin(i*.7+j))
        }
      }
      if(i>=12){
        for(const s of sides)spark(c+6*s,2,1+(i+2*s)%3)
        stamp(c-3,0,'.##.##./#######/.#####./..###../...#...')
      }
    })
  })

  // First breakthrough in the service tunnel in 1990. The trains came in 1994.
  // https://www.getlinkgroup.com/en/our-group/history/
  const channel=shortFilm('kanal','Baustelle',({w,c,base,shot,stamp,dot,line,title,ease})=>{
    function strait(i,y){
      for(const s of sides){
        const x=c+s*(c-7)
        line(x,y,x+s*4,y-3);line(x+s*4,y-3,x+s*8,y-3)
      }
      for(let u=7;u<w-7;u++)if(sin(i*.6+u)>.1)dot(u,y)
    }
    shot('kueste','Von beiden Küsten unter das Meer',i=>{
      for(let u=0;u<w;u++)if(u<7||u>w-8||sin(i*.6+u)>.1)dot(u,6)
      title('GB',5,-3,'tiny');title('FR',w-5,-3,'tiny')
      const x=c-8+round(i*.6)
      stamp(x-4,2,'  ##/  ####/#########/.#######.')
      for(const s of sides){
        const k=s===-1?c+1:c-5
        const u=c+s*(c-2-round(k*ease(i/27)))
        for(const y of [8,base])line(c+s*c,y,u,y)
        dot(u,9)
      }
    })
    shot('bohrer','Die letzte Kreidewand',i=>{
      const middle=c+2,d=round(11-8*ease(i/27))
      line(0,0,w-1,0);line(0,base,w-1,base)
      for(const s of sides){
        const x=middle+s*d
        for(let y=2;y<9;y++){
          const r=y===2||y===8?1:0
          dot(x+s*r,y)
          if((y+i)%3!==0)dot(x+s*(r+1),y)
        }
        line(x+3*s,3,x+3*s,7)
        for(let j=0;j<4;j++)line(x+(3+j*4)*s,4,x+(6+j*4)*s,6)
        for(const y of [2,8])line(x+4*s,y,c+s*c,y)
        for(let j=0;j<3;j++)dot(x-s*(1+(j+i)%2),2+(j*5+i)%7)
      }
      if(i>18){
        line(middle,1,middle-1,4)
        line(middle-1,4,middle+1,6)
        line(middle+1,6,middle,base)
      }
    },7)
    shot('treffen','Handschlag unter dem Ärmelkanal',i=>{
      const gap=round(12*(1-ease((i-3)/17)))
      for(const s of sides){
        const x=c+s*(gap+4)
        line(x,3,c+s*c,3);line(x,8,c+s*c,8)
        line(x,3,x,8);line(x+3*s,3,x+3*s,8);dot(x+1.5*s,6)
        line(x,4,x-3*s,4);line(x,7,x-3*s,7)
        line(x-3*s,4,x-4*s,6);dot(x-4*s,7)
        for(let j=0;j<3;j++){
          const y=i-j*2
          if(y>=0&&y<11)dot(c+s*(j+y%2),y)
        }
      }
      if(i>=17){
        stamp(c-5,2,'      ##   /...###..###/###..###..#/#..##..####/#....##...#/.##...##.#./...###..#../......##...')
        for(const s of sides)line(c+4*s,2,c+(5+i%3)*s,0)
      }
    })
    shot('verkehr','1994 fährt der Eurostar',i=>{
      strait(i,6)
      title('1994',c,-3,'tiny')
      line(0,base,w-1,base)
      const x=-6+round(i*(w+15)/27)
      for(let j=0;j<=4;j++)stamp(x-12*j,base-3,j===0?'########  /#.#.#.#.##/###########':'###########/#..#..#..##/###########')
    },7)
  })

  // Solar eclipse in southern Germany, 11 August 1999. A changing mask,
  // not a darkened picture, keeps the crescent legible in one bit.
  // https://www.stadtklima-stuttgart.de/index.php?id=482%2C0%2C0%2C1%2C0%2C0
  const eclipse=shortFilm('sofi','Natur',({w,c,base,shot,stamp,dot,line,title,spark,glints,ease})=>{
    function sky(i,cloudX){
      stamp(3,0,'  #/  #/  #/#####/ ###/  #/  #/  #/  #/ #.#/#...#')
      for(let x=0;x<w;x++){
        const y=base-floor(1+sin(x*.45))
        if(x>9)dot(x,y)
      }
      stamp(cloudX,5,'  ####/ ######/#########')
      if(i%6<3)dot(5,0,0)
    }
    function disc(x,y,r,offset){
      for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++)
        if(u*u+v*v<=r*r+.5&&(u-offset)**2+v*v>r*r+.5)dot(x+u,y+v)
    }
    function corona(i,p){
      for(let j=0;j<26;j++){
        const a=j*PI/13,span=1+(j%3)*2+1.3*sin(j+i*.42)
        const r=5+span*p*abs(cos(a))
        line(c+5*cos(a),5+5*sin(a),c+r*cos(a),5+r*sin(a))
      }
    }
    shot('datum','Stuttgart am 11. August',i=>{
      const x=round(w-6-(c-6)*ease((i-12)/15)),r=round(2+2*ease((i-12)/15))
      if(i<14)title('11.8.99',c,0,'tiny')
      sky(i,i<14?w:w-8-(i-14)*2)
      if(i<14){
        for(let j=0;j<8;j++){
          const a=j*PI/4+i*.06
          dot(x+4*cos(a),3+4*sin(a))
        }
      }
      disc(x,i<14?3:round(3+2*ease((i-12)/15)),r,-10)
    })
    shot('mond','Der Mond schiebt sich vor die Sonne',i=>{
      const d=-9+9*ease(i/29)
      for(const s of sides){
        for(let j=-2;j<=2;j++){
          const u=c+9*s
          if(j===0||i<16)line(u,5+2*j,u+s*(2+round(sin(i*.6+j))),5+3*j)
        }
      }
      if(i>15)corona(i,ease((i-15)/12))
      disc(c,5,4,d)
      if(i>21)spark(c+4,5,1+(i-21)%3)
    })
    shot('kernschatten','Im Kernschatten',i=>{
      corona(i+28,1)
      glints(i)
      for(const s of sides)for(let k=0;k<4;k++){
        const u=(i+k*7)%28
        dot(c+s*(8+u*.36),5+sin(k*4+u*.05))
      }
      if(i<6)spark(c+5,5,3-floor(i/2))
      if(i>21)spark(c-5,5,1+floor((i-22)/2))
    })
    shot('licht','Das Sonnenlicht kehrt zurück',i=>{
      const q=ease((i-12)/15),r=round(4-2*q),x=round(c+(c-6)*q),y=round(5-2*q)
      if(i<15){
        corona(i+56,1-ease(i/14))
        if(i<6)spark(c-5,5,3-floor(i/2))
      }else sky(i,round(-10+(w+3)*q))
      disc(x,y,r,9*ease(i/17))
      if(i>19)for(let j=0;j<8;j++){
        const a=j*PI/4
        dot(x+4*cos(a),y+4*sin(a))
      }
    })
  })

  // Three contacts with comet 67P, with a much smaller second hop.
  // https://esoc.esa.int/content/rosetta
  const philae=shortFilm('philae','Weltraum',({w,c,base,shot,stamp,dot,line,spark,ease,glints})=>{
    function orbiter(x,y){
      stamp(x-10,y-2,'         # #/       #######/###.###.#####.###.###/#########...#########/###.###.#####.###.###')
    }
    function probe(x,y){
      stamp(x-4,y,'    #   #/  ######/  ##..##/  ######/ #..#..#/#...#...#')
    }
    function soil(i){
      line(0,base,w-1,base)
      for(let j=0;j<7;j++){
        const x=(j*7+2*w-i)%w
        if(j%2)stamp(x-1,base-1,' ##/###')
        else dot(x,base,0)
      }
    }
    shot('orbit','Rosetta erreicht 67P',i=>{
      glints(i)
      const x=w-15+round(2*cos(i*.15))
      stamp(x,0,'      ####/    #######/   #####..###/    ########.##/    .##########/ #####.######/#...########/##########/###.######/ #######/   ###')
      const u=round(-8+23*ease(i/27)),y=5+3*sin(i*.21)
      orbiter(u,y)
      if(i>10){
        const d=(i-11)%8
        dot(u+9+d,y-2+d*.3);dot(u+9+d,y-1+d*.3)
      }
    })
    shot('trennung','Philae löst sich',i=>{
      const y=round(1-10*ease((i-5)/20))
      for(let j=0;j<7;j++)dot((8*j+1)%w,(12+j*5-floor(i*.4))%12)
      for(const s of sides){
        const x=c+5*s
        line(x,y,c+19*s,y);line(x,y+3,c+19*s,y+3)
        for(let j=0;j<5;j++)line(x+3*j*s,y,x+3*j*s,y+3)
      }
      stamp(c-5,y-3,'    ###/    #.#/   #####/###########/##..###..##/###########/.#########.')
      const p=round(4-2*ease((i-6)/9)+(base-7)*ease((i-15)/12))
      if(i>=19)soil(i+9)
      probe(c,p)
    })
    shot('huepfer','Zwei Sprünge über das Eis',i=>{
      const d=max(0,i-2),q=d<17?d/17:min(1,(d-17)/7)
      const x=round(c-11*ease(d/24))
      const y=base-5-round((d<17?5:2)*4*q*(1-q))
      soil(i+37)
      probe(x,y)
      for(const s of sides){
        if(y>=base-6)for(let k=0;k<3;k++)dot(x+s*(4+2*k),base-1-(i+k)%3)
        dot(c+s*15,2+sin(i*.33+s))
      }
    })
    shot('funk','Ein Signal aus der Felsspalte',i=>{
      soil(64)
      const x=c-11
      probe(x,base-5)
      stamp(0,2,'####/#####/####/###/#####/###.##/######/######/#######')
      stamp(x+5,base-3,'##/####/####..##/########')
      const u=w-10+round(2*sin(i*.2))
      orbiter(u,3)
      for(let j=0;j<3;j++){
        const d=(i+j*7)%21/21
        const a=x+4+d*(c-8)
        line(a-1,2,a+1,3)
        line(a+1,3,a-1,4)
      }
      if(i>14)spark(u,8,1+i%3)
    })
  })

  // Looking down on the grounded vessel, then at the bow and back overhead.
  // https://boskalis.com/press/press-releases-and-company-news/suez-canal-unblocked-we-pulled-it-off
  const suez=shortFilm('suez','Hafen',({w,c,base,shot,stamp,dot,line,title,ease})=>{
    function banks(i){
      for(const s of sides){
        const y=s===-1?0:base
        line(0,y,w-1,y)
        for(let k=0;k<4;k++){
          const x=(i+11*k)%w
          if(x<8||x>w-9)line(x,y-2*s,x+2,y-2*s)
        }
      }
    }
    // Rotate the rows of containers and the bridge together, with the
    // canal running horizontally so the freed ship can sail off to the right.
    function vessel(x,a){
      for(let k=-15;k<=15;k++){
        const y=round(base/2-a*k)
        const r=k===15||k===-15?0:k>=13||k===-14?1:2
        for(let d=-r;d<=r;d++)
          dot(x+k,y+d,Number(abs(d)===r||k===-10||k===-9||(d!==0&&k%4!==0)))
      }
    }
    shot('fest','Ever Given läuft auf Grund',i=>{
      const p=ease(i/22)
      banks(i)
      vessel(round(4+(c-4)*p),.29*p)
      if(i>20){
        for(const s of sides)for(let j=1;j<=3;j++)dot(c+s*(15+j),s===1?1+j:base-1-j)
      }
    })
    shot('sand','Sand weg vom Bug',i=>{
      stamp(0,0,'##################/#...#...#...#...#/#################/###############/#..#..#..#..##/#############/###########/##########/#########/########')
      const x=w-11
      stamp(x-5,base-6,'    ####/   #...#/   #...###/ ##########/###########/#..#..#..##/###########')
      const q=.5-.5*cos(i*PI/8)
      const elbow=x-10+q*5,y=1+q
      const u=c-12+q*12,v=base-2-4*sin(q*PI)
      for(let j=0;j<=1;j++){
        line(x-2,base-3+j,elbow,y+j)
        line(elbow,y+j,u,v+j)
      }
      stamp(u-2,v-1,'#..#/####/.###')
      line(0,base,w-1,base)
      for(let j=0;j<6;j++){
        const k=i%16-7
        if(k>=0&&k<6)dot(c+j*1.35,base-1-(5-k)*abs(cos(j)))
      }
      for(let j=0;j<5;j++)line(10+2*j,base,10+2*j,base-max(0,3-j-floor(i/8)))
    },7)
    shot('zug','Schlepper ziehen den Riesen frei',i=>{
      banks(27+i)
      const p=ease((i-5)/22)
      for(const s of sides){
        const x=c+s*(17+3*p),y=5+2*s*(1-p)
        line(x,y,c+s*13,5-s*4*(1-p))
        stamp(x-2,y-1,'.###./##.##/.###.')
        for(let j=0;j<3;j++)dot(x+s*(3+j),y+sin(i+j))
      }
      vessel(c,.29*(1-p))
    })
    shot('fahrt','Freie Fahrt im Suezkanal',i=>{
      const d=round(58*(i/27)**1.6)
      banks(i+55)
      vessel(c+d,0)
      for(const s of sides)line(c+d-16,5+s,c+d-20-i%4,5+3*s)
      if(i>=19)title('FREI',c,0,'tiny')
      else stamp(d-12,4,'######./#######/######.')
    })
  })

  globalThis.historyStories=[
    ['Eisenbahn','Mit dem Adler nach Fürth · 1835',adler],
    ['Fliegerei','LZ 1 über dem Bodensee · 1900',zeppelin],
    ['Motorsport','24 Stunden von Le Mans · 1923',mans],
    ['Stadtleben','Rosinenbomber über Berlin · 1948',candy],
    ['Baustelle','Durchbruch im Ärmelkanal · 1990',channel],
    ['Natur','Die Sonnenfinsternis · 1999',eclipse],
    ['Weltraum','Philae landet auf 67P · 2014',philae],
    ['Hafen','Suezkanal wieder frei · 2021',suez]
  ]
})()
