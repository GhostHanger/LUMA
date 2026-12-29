// Six little fictions for the 40C3 badge. The cuts carry a moving object,
// a silhouette or a light from one shot into the next.
(() => {
  const {min,max,round,floor,sin,cos,abs,PI}=Math
  const sides=[-1,1]
  function congress(key,name,director){
    return ['40C3',name,shortFilm('con-'+key,'40C3',director)]
  }

  // The Berlin installation had 18 windows per floor, eight floors high.
  // Keep the 18 × 8 logical picture while pulling back from facade to pendant.
  const windows=congress('fenster','Blinkenlights im Taschenformat',kit=>{
    const {w,c,base,shot,dot,line,stamp,title,ease,spark}=kit
    const heart=['...###..###...','..##########..','..##########..','...########...','....######....','.....####.....','......##......']
    function frame(x,y,dx,dy){
      line(x,y,x+dx,y);line(x,y+dy,x+dx,y+dy)
      line(x,y,x,y+dy);line(x+dx,y,x+dx,y+dy)
    }
    function facade(zoom,on){
      const step=1+zoom
      frame(c-1-round(9*step),0,2*round(9*step)+1,9)
      for(let y=0;y<8;y++)for(let x=0;x<18;x++){
        if(on(x,y))dot(c-.5+(x-8.5)*step,1+y)
      }
    }
    function lit(x,y){return heart[y]?.[x-2]==='#'}
    shot('alex','Alexanderplatz · 2001',i=>{
      const q=ease((i-12)/15),left=round(11-30*q)
      stamp(left-8,0,'..#/..#/.###/#####/.###/..#/..#/..#/.#.#/.#.#')
      // The window chase is already visible in the wide shot. A tram
      // crosses the square faster than the buildings behind it.
      frame(left,1,11,7)
      for(let y=0;y<3;y++)for(let x=0;x<5;x++){
        if((i+2*y-x+10)%10<4)dot(left+1+x*2,2+y*2)
      }
      if(i<14)title('2001',w-11,-1,'tiny')
      const tram=w-1-2*i-round(30*q)
      stamp(tram,base-3,'....##..../##########/##.#.#.#.#')
      const shift=round((w+c)*(1-q))
      frame(c-19+shift,0,37,9)
      for(let x=0;x<18;x++)for(let y=0;y<8;y++){
        if((x+3*y+i)%7<2)dot(c-17+shift+2*x,1+y)
      }
      line(0,base,w-1,base)
    })
    shot('licht','144 Fenster gehen an',i=>{
      facade(1,(x,y)=>x<=i-3?lit(x,y):(x+3*y+27+i)%7<2)
      if(i<20)for(let y=0;y<8;y++)dot(c-21+2*i,y+1)
      if(i>=21)for(const d of sides)spark(c+15*d,4,1+Number(i>23&&i<27))
    })
    shot('klein','Ein Hochhaus schrumpft',i=>{
      const z=1-ease((i-3)/16)
      facade(z,lit)
      for(const d of sides){
        const x=c+round(10+9*z)*d
        line(x,1,x+6*d,0)
        if(i>8)for(let j=0;j<3;j++){
          const k=(i-8+j*4)%12
          dot(x+(12-k)*d,2+j*3)
        }
      }
    })
    shot('badge','25 Jahre später am Band',i=>{
      const shift=round(10*ease(i/12))
      const half=10+round(3*ease(i/12))
      frame(c-half,0,2*half-1,9)
      for(const d of sides){
        line(c+half*d,1,c+(half+6)*d,0)
        spark(c+18*d,5,[1,2,3,2,1,1,0][i%7])
      }
      for(let y=0;y<7;y++)for(let x=0;x<18;x++)if(lit(x,y))dot(c-9+x,y+1-shift)
      if(shift>=4)title('40C3',c,9-shift,'tiny')
    })
  })

  // Two volunteers, one low fire door and a well-rested beneficiary.
  const couch=congress('sofa','Engel im Sofaeinsatz',kit=>{
    const {w,c,base,shot,dot,line,stamp,title,spark,ease}=kit
    function angel(x,dir,feet,i,bent=0){
      const y=feet-9+bent
      line(x-1,y,x+1,y)
      stamp(x-1,y+2,'###/#.#/###/.#/.#')
      const flap=round(sin(i*.82))
      for(let j=0;j<3;j++)line(x-2*dir,y+4+j,x-(5-j)*dir,y+2+j+flap)
      line(x,y+5,x+3*dir,feet-3)
      for(const s of sides)line(x,y+6,x+s*(1+Number(i%6<3)),feet-Number(i%4===0&&s===1))
    }
    function seat(x,y,fold){
      const lift=round(3*(1-fold))
      if(lift){
        line(x-5,y-lift,x+5,y-lift)
        for(const a of [-5,0,5])line(x+a,y-lift,x+a,y)
      }
      stamp(x-7,y,'##...........##/###############/..#.........#')
    }
    function gate(x){
      line(x,0,x,base-5);line(x+1,0,x+1,base-5)
      line(x-2,base-5,x+3,base-5)
      for(let j=0;j<4;j++)dot(x+3+j,base-6-j)
    }
    function pair(x,i,fold=0,bent=0){
      seat(x,base-3,fold)
      for(const d of sides)angel(x+d*10,-d,base,i,bent)
    }
    shot('los','Zwei Engel, ein Auftrag',i=>{
      const x=round(-8+32*ease(i/27))
      if(i<16)title('40C3',w-11,-1,'tiny')
      pair(x,i)
      for(let j=0;j<9;j++)dot(j*6-i%6,base)
    })
    shot('tuer','Die Tür ist zu niedrig',i=>{
      // First volunteer ducks through. The sofa bounces off the lintel.
      const x=c-5+round(3*ease(i/7)-2*ease((i-7)/3)),door=c+4
      pair(x,i,ease((i-16)/8))
      gate(door)
      if(i>5&&i<13)spark(door-2,base-6,1+Number(i<10))
      if(i>=12&&i<19)title('?',door+11,-3,'tiny')
    })
    shot('klapp','Zum Glück ein Klappsofa',i=>{
      const door=c+4-round(32*ease(i/21))
      const x=c-4+round(4*ease(i/18))
      pair(x,i,1-ease((i-20)/7),round(4*ease((i-3)/4)*(1-ease((i-12)/4))))
      gate(door)
      if(i>21)for(const d of sides)spark(c+5*d,2,1+Number(i===24))
    })
    shot('besetzt','Schon besetzt',i=>{
      const x=c+round(20*(1-ease(i/12))),y=base-4-round(3*sin(PI*min(i,12)/12))
      seat(c,base-3,0)
      for(const d of sides)angel(c+12*d,-d,base,2+min(i,8))
      stamp(x-5,y-3,'#...#/#####..###/#.#.#######/.#########')
      if(i<13)line(x+4,y-1,x+6,y-3)
      else{
        stamp(x+4,y-1,'...# /####')
        stamp(x+1+floor((i-13)/5),max(0,y-6),'###/.#./###')
        for(const d of sides)spark(c+d*18,3,1+Number(i%7<3))
      }
    })
  })

  const call=congress('ruf','DECT · Moin, Erdlinge!',kit=>{
    const {w,c,base,shot,dot,line,stamp,title,ease,spark,glints}=kit
    function phone(x,y,i){
      stamp(x,y,'.....#/######/#....#/#....#/######/#.#.##/##.#.#/#.#.##/######')
      if(i%6<4)line(x+2,y+2,x+3,y+2)
    }
    function wave(x,y,r){
      for(let j=-r;j<=r;j++)dot(x+r-.5*j*j/r,y+j)
    }
    function disk(x,y){
      stamp(x-6,y,'    #####   /   ##...##  / .#########./##..##.##..##/ .#########. ')
    }
    shot('klingel','Es klingelt am 40C3',i=>{
      const x=6+round(1.3*sin(2*i))
      phone(x,1,i)
      if(i<18)title('40C3',c+7,-1,'tiny')
      for(let j=0;j<3;j++){
        const d=(i+j*3)%10
        if(d>0&&d<=6)wave(x+6,5,d)
      }
      if(i>=18)for(let k=0;k<3;k++)wave(12+(i-18)*2-3*k,5,4-k)
    })
    shot('himmel','Funkwellen über Hamburg',i=>{
      const rise=round(9*ease((i-11)/16))
      stamp(1,2+rise,'...#/...#/.#####/..###/...#/...#/...#/..#.#/..#.#')
      stamp(c-8,4+rise,'#.............# /##...##.....###/###############/#.#.#.##.#.#.##/###############/#.###.#######.#/###############')
      stamp(w-10,3+rise,'.......#/.#######/..#...##/..#...##/..#...##/......##/.....####')
      line(0,base+rise,w-1,base+rise)
      for(let k=0;k<3;k++)wave(3+i-3*k,2+round(i*.11),3-k)
      for(let j=0;j<8;j++)dot(j*6,(j*7+rise)%21-7)
      if(i>15)disk(w+4-round((i-15)*.85),1)
    })
    shot('orbit','Da geht jemand ran',i=>{
      const x=w-6-round((c-4)*ease(i/15)),y=1+round(sin(i*.5))
      glints(i);disk(x,y)
      if(i<7)wave(w-14+i,y+3,3)
      if(i>=8){
        const k=round(3*ease((i-8)/7))
        for(const d of sides)line(x+d,5+y,x+3*d,5+y+k)
        stamp(x-2,5+y+k,'.###/##.##')
        for(const d of sides)spark(x+8*d,4,1+Number(i%4<2))
      }
    })
    shot('moin','Grüße aus der Umlaufbahn',i=>{
      const y=round((1-ease(i/8))*-6)
      stamp(4,y,'..#...#/...#.#/..#####/.#######/##.###.##/#########/.##...##/..#####/...###/..#####')
      const v=round(sin(.85*i))
      line(11,y+9,15,y+6+v)
      stamp(14,y+3+v,'#.#/###/.#')
      if(i>4)title('MOIN'.slice(0,min(4,floor((i-1)/4))),w-13,0)
      if(i>19)spark(w-3,1,1+i%2)
    })
  })

  const mate=congress('mate','Die letzte Mate um 23:42',kit=>{
    const {w,c,h,base,shot,dot,line,stamp,title,ease,spark}=kit
    function bottle(x,y,cap=true){
      stamp(x-3,y,'..###../...#.../..###../.#####./##...##/#..#..#/#.#.#.#/##...##/.#####.')
      if(!cap)for(let k=-1;k<=1;k++)dot(x+k,y,0)
    }
    function coinslot(){
      stamp(w-11,1,'#########/#.......#/#.#####.#/#.......#/#########')
    }
    shot('durst','23:42 · Akku leer',i=>{
      title('23:42',15,0)
      stamp(w-14,3,'##########/#........##/#........##/#........##/##########')
      for(let j=0;j<max(0,8-floor(i/2));j++)line(w-13+j,4,w-13+j,6)
      if(i>15&&i%6<3)stamp(w-11,4,'..#/.##/.#')
      for(let j=0;j<5;j++)dot(2+(j*9+i)%w,base)
    })
    shot('geld','Die letzte Flasche im Fach',i=>{
      const x=round(c+2+ease(i/20)*(c-9)),y=round(base-2-5*ease(i/20)-1.4*abs(sin(i*.5)))
      bottle(10,0)
      line(1,9,18,9);line(18,9,18,0);line(1,0,1,9)
      coinslot()
      if(i<21){
        const d=round(2*abs(cos(i*.62))*(1-ease((i-16)/4)))
        for(const s of sides){
          line(x+s*d,y-1,x+s*d,y+1)
          line(x-d*.6,y+s*2,x+d*.6,y+s*2)
        }
        dot(x,y)
      }else{
        spark(w-7,8,i%3+1)
        if(i>24)for(let k=6;k<14;k++)dot(k,9,0)
      }
    })
    function shelves(x,y){
      line(x,0,x,base);line(x+1,0,x+1,base)
      line(x,base,x+9,y);line(x+9,y,x+12,y)
      line(x+24,base,x+16,y);line(x+16,y,x+24,y)
      stamp(x+26,2,'#####/#...#/#####/..#/..#')
    }
    shot('stau','Festgeklemmt!',i=>{
      const r=i>8&&i<23?round(2*sin(i*2)):0
      const x=c-15+r,y=base-2
      shelves(x,y)
      bottle(x+14,min(1,-6+i)+Number(i>=23))
      if(i>=8&&i<23)for(const d of sides){
        const u=x+14+d*7
        line(u,4,u+d*(2+i%3),2)
        line(u,6,u+d*(3-i%2),6)
      }
      if(i>=23)spark(x+15,2,2)
    })
    // The compressed gas fires the cap into the battery, which charges up.
    shot('pfand','Kronkorken mit Reststrom',i=>{
      const x=c-11,y=base-8,q=ease((i-3)/12)
      bottle(x,y,i<4)
      const meter=w-21
      line(meter,1,meter+18,1);line(meter,9,meter+18,9)
      line(meter,1,meter,9);line(meter+18,1,meter+18,9)
      stamp(meter+19,4,'##/##/##')
      if(i>=4){
        const u=x+(meter-x)*q,v=y+q*3-2.2*sin(q*PI)
        if(i<16)line(u-1,v,u+1,v+i%2)
        for(let j=0;j<6;j++){
          const a=(i+j*3)%10
          dot(x+2+(j%3)*3+a,y+1-a*.28+j%2)
        }
      }
      if(i>14){
        for(let k=0;k<min((i-14)*3,17);k++)line(meter+1+k,2,meter+1+k,8)
        spark(meter-2,5,1+(i%3))
      }
      if(i>=20){
        const {pixels,width}=ledText({text:'40C3',font:'tiny',spacing:1},h)
        pixels.forEach((v,n)=>{if(v)dot(meter+2+n%width,floor(n/width),0)})
      }
    })
  })

  // The missing connection on a badge is exactly the length of one bug.
  const bug=congress('bug','Ein Bug im Badge',kit=>{
    const {w,c,base,shot,dot,line,stamp,title,ease,spark}=kit
    function trace(){
      for(const d of sides){
        const x=c+5*d
        stamp(x-1,4,'###/#.#/###')
        line(x+d,5,x+6*d,5)
        line(x+6*d,5,x+10*d,5-3*d)
        line(x+10*d,5-3*d,x+15*d,5-3*d)
        for(const y of [0,10])line(x+8*d,y,x+15*d,y)
        for(let j=-1;j<2;j++)line(x+13*d,5+j*2,x+16*d,5+j*2)
      }
    }
    function insect(x,y,i){
      stamp(x-3,y-2,' ..##. /.#####./##.##.#/.#####./ ..##. ')
      for(const d of sides){
        for(let k=0;k<3;k++){
          const u=x-2+2*k
          line(u,y+2*d,u+(k+i)%2*2-1,y+3*d)
        }
        line(x+3,y,x+5,y+2*d)
      }
    }
    shot('test','Lötprobe am Assembly-Tisch',i=>{
      trace()
      const press=ease(i/8)*(1-ease((i-17)/8))
      const tip=c-5-round(8*(1-press))
      stamp(tip-11,-4+round(4*press),'.......    / ######    / .######   /   ..####  /     ...## /        ..##')
      if(i>=7&&i<19)for(let k=0;k<4;k++){
        const d=(i+2*k)%6
        dot(c-5+(k%2?d:-d),4-d)
      }
      if(i>17){
        const x=c-5-round((i-18)*1.5)
        spark(x,5+3*min(1,(c-5-x)/10),2)
      }
    })
    shot('luecke','Ein Kontakt fehlt',i=>{
      trace()
      const x=c-19+round(14*ease((i%14)/10))
      spark(x,5+3*min(1,(c-5-x)/10),2)
      if(i>9&&i%8<6)title('?',c+1,-1,'tiny')
      const u=w+6-round(12*ease((i-15)/12))
      insect(u,5,i)
    })
    shot('kabel','Sechs Beine helfen aus',i=>{
      trace()
      const x=round(w-6-(c-6)*ease(i/19))
      insect(x,5,i)
      if(i>=17){
        line(c-5,5,c-3,5);line(c+3,5,c+5,5)
        for(const d of sides)spark(c+d*(i-12),5,1+i%2)
      }
    })
    shot('leuchten','Jetzt blinkt sogar der Bug',i=>{
      const x=c-round(14*ease(i/10))
      if(i<=9)trace()
      insect(x,5,i)
      if(i>=7){
        const d=round(2+sin(i*1.6))
        for(const s of sides){
          line(x,5,x-3,5+s*(d+2));line(x-3,5+s*(d+2),x+2,5+s*3)
          dot(x,5+4*s)
        }
        const offset=round(24*(1-ease((i-6)/8)))
        title('40C3',c+7+offset,0)
        if(i>16)for(let j=0;j<6;j++)dot(c-5+j*4,base-Number((j+i)%3===0))
      }
    })
  })

  // A Hackertour into Hamburg's model railway. A huge hand gives away
  // the scale of the "full size" train at the end.
  const model=congress('modell','Model Citizens in 1:87',kit=>{
    const {w,c,base,shot,dot,line,stamp,title,spark,ease}=kit
    function canal(i){
      for(let x=0;x<w;x++){
        if((x+i)%7<4)dot(x,base)
        if((x+3*i)%9<4)dot(x,base-1)
      }
    }
    function rail(i){
      line(0,base-1,w-1,base-1)
      for(let x=0;x<w;x++)if((i+x)%4<2)dot(x,base)
    }
    function engine(x,y,i){
      stamp(x-15,y-6,'######....##.../#...#.....##.../#.#.##########./###############/.#..#....#..#../.#..#....#..#..')
      for(const j of [3,11]){
        stamp(x-16+j,y-2,'.##./####/.##.')
        dot(x+j-15+i%2,y-1,0)
      }
      line(x-12,y-1-i%2,x-4,y-1-i%2)
      for(let j=0;j<3;j++){
        const d=(i+3*j)%9
        dot(x-4-d,y-7-floor(d/3))
      }
    }
    shot('kanal','Hackertour in die Speicherstadt',i=>{
      for(let j=0;j<4;j++){
        const x=1+j*12-floor(i/5)
        stamp(x,0,'....#/...###/..#####/.#######/#########/#.#.#.#.#/#########/#.#.#.#.#/#########')
        if(j===2)stamp(x+3,5,'###/#.#/.../...')
      }
      canal(i)
      const u=-8+round(i*1.8)
      stamp(u,5,'    ####/ ..######../###########/ #########')
    })
    shot('bahn','Der Nachtzug fährt ab',i=>{
      rail(0)
      const x=15+round(22*ease((i-6)/24))
      if(i<18)title('40C3',w-10,-2,'tiny')
      stamp(w-5,base-8,'###/#.#/###/.#/.#/.#/.#')
      if(i>6)dot(w-4,base-7)
      engine(x,base-2,i)
      for(let j=0;j<2;j++)stamp(x-30-j*15,base-6,'##############/#..#..#..#..##/##############/..##......##../..##......##..')
    })
    shot('waggon','Die kleinsten Fahrgäste',i=>{
      // A one-column pan keeps the thin arms legible at speed 7.
      const x=-i
      for(let j=0;j<5;j++){
        const u=x+16*j
        stamp(u,0,'################/#..............#/#..............#/#..............#/#..............#/#..............#/#..............#/#..............#/################')
        const y=2+Number(j%2===0)
        if(j===2)stamp(u+3,y-1,'#...#/#####/#.#.#/.###./..#../.###.')
        else stamp(u+4,y,'###/#.#/###/.#./###')
        if(j===3)stamp(u+3,y-1,'#####/..#..')
        line(u+6,y+3,u+10,y+2+sin(i*.7+j));line(u+10,y+2+sin(i*.7+j),u+10+sin(i+j),y+sin(i*.7+j))
        for(const k of [3,11])stamp(u+k,9,'##/##')
      }
    },7)
    shot('hand','Eine Hand hebt den Zug an',i=>{
      rail(0)
      const lift=ease((i-13)/10)
      const x=c-round(10*lift),y=base-2-round(2*lift)
      const palm=round(y-5-7*(1-ease(i/12)))
      engine(x+8,y,i)
      for(const d of sides){
        const u=x+d*(12-round(3*ease((i-8)/5)))
        for(let v=0;v<=palm+3;v++) {
          const bend=v>=palm+2?1:0
          line(u-d*bend,v,u+d*(2-bend),v)
        }
        dot(u-2*d,palm+3)
      }
      if(i>=17)title('1:87',w-10,-1,'tiny')
    })
  })

  globalThis.congressStories=[windows,couch,call,mate,bug,model]
})()
