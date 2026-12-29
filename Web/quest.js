// Tiny, original fantasy vignettes. All coordinates refer to physical LEDs.
(() => {
  globalThis.drawQuest = ({w,h,cx,cy,loop,dot,line,sprite,spark}) => {
    const {round,floor,max,min,abs,sin,cos,PI}=Math
    const tau=2*PI
    const quest=(id,name,n,paint,speed=7)=>loop('quest-'+id,name,speed,n,paint,'Fantasy')
    const stamp=(x,y,pattern)=>sprite(x,y,pattern.split('/'))
    function mirrors(draw){
      for(const s of [-1,1])draw(s)
    }
    function twinkle(x,y,t){
      const a=cos(t)
      spark(x,y,a>.68?2:a>-.45?1:0)
    }

    quest('drache','Feuerdrache',28,(i,t)=>{
      const x=cx-21
      // Curved horns, swept ears and a notched nostril. Leave the eye dark.
      stamp(x,0,'..##......##/...####....##/....###########/..###############/....#####..###########/..###########...####.#/.....#######.......###/....#######/..########/..#######/########')
      if(i===21||i===22)line(x+9,4,x+10,4)
      const breath=(1+cos(t))*.5
      const jaw=7+round(breath*2)
      line(x+10,7,x+14,jaw);line(x+14,jaw,x+19,jaw-1);dot(x+19,jaw-2)
      const reach=round(20*breath)
      for(let j=0;j<reach;j++){
        const a=j/reach, y=7-3*a+sin(4*t-j*.7)*a
        const width=(a<.2?0:sin(PI*(a-.2)/.8))*min(2.4,reach*.19)
        line(x+20+j,y-width,x+20+j,y+width)
        if(width>1.4)dot(x+20+j,y,0)
      }
      for(let k=0;k<4;k++){
        const age=(i+k*7)%28
        const d=age*.78
        if(d>reach*.65)dot(x+22+d,7-d*.29+sin(k*4+age*.5))
      }
    })

    quest('klinge','Sternenklinge',24,(i,t)=>{
      const lift=round(1-cos(t)),y=2-lift
      stamp(cx-4,y,'...###.../....#..../#...#...#/#########/...###.../...#.#.../...#.#.../...#.#.../....#....')
      // The boulder hides the tip. Dust peels away from the stone.
      for(let j=0;j<3;j++)line(cx-3-j*2,h-3+j,cx+3+j*2,h-3+j)
      dot(cx+1,h-2,0);dot(cx,h-1,0)
      mirrors(s=>{
        for(let j=0;j<3;j++){
          const a=((i+j*8)%24)/24
          const x=cx+s*(5+14*a)
          dot(x,h-2-6*sin(PI*a))
          if(a<.68)dot(x-s,h-3-6*sin(PI*a))
        }
        twinkle(cx+12*s,cy-3,t+s)
      })
    },6)

    quest('truhe','Schatzfund',28,(i,t)=>{
      const x=cx-8,base=h-5,k=round(1.5*(1+cos(t)))
      stamp(x,base,'#######..#######/##.#..####..#.##/##.#..#..#..#.##/##.#..####..#.##/.##############.')
      stamp(x,base-3-k,'..############../.###........###./##.#........#.##')
      if(k){
        mirrors(s=>line(cx+(s>0?6:-7),base-1-k,cx+(s>0?7:-8),base))
        for(let j=0;j<6;j++){
          const a=(i+j*5)%14
          if(a<9)dot(x+2+j*2,base-1-min(k-1,floor(a/4)))
        }
      }
      for(let j=0;j<6;j++){
        const a=(i+4*j)%28,s=j%2?1:-1
        const f=a/27
        if(f>.74||f<.23){
          const p=(f<.23?f+1:f)-.74
          spark(cx+s*(9+22*p),base-4*sin(PI*p*2),p>.12&&p<.34?2:1)
        }
      }
    },6)

    quest('trank','Heiltrank',24,(i,t)=>{
      stamp(cx-5,0,'...#####.../....#.#..../....#.#..../...#...#.../..#.....#../.#.......#./#.........#/#.........#/.#.......#./..#.....#../...#####...')
      for(let j=-3;j<=3;j++){
        const y=6+round(.9*sin(t*2+j*.64))
        line(cx+j,y,cx+j,abs(j)>2?8:9)
      }
      dot(cx-2,7,0);dot(cx-1,8,0)
      mirrors(s=>{
        for(let j=0;j<2;j++){
          const a=(i+12*j+(s>0?5:0))%24
          const x=cx+s*(10+7*j)+round(sin(a*tau/24)),y=h-1-a*.47
          const r=a>=4&&a<=17?2:1
          spark(x,y,r)
          if(a>=9&&a<=14){line(x-2,y,x+2,y);line(x,y-2,x,y+2)}
        }
      })
    },6)

    quest('mondtor','Mondportal',24,(i,t)=>{
      // Tilted orbits cross at the entrance between two stone pillars.
      mirrors(s=>{
        const x=cx+10*s
        line(x,4,x,h-1);line(x+s*2,4,x+s*2,h-1)
        line(x-s,3,x+s*3,3);line(x-s,h-1,x+s*3,h-1)
        for(let j=0;j<11;j++)dot(cx+j*s,round(3*(j/10)**3))
        twinkle(cx+s*17,cy+s*2,t+2*s)
      })
      for(let k=0;k<2;k++)for(let j=0;j<8;j++){
        const a=t+PI*k-j*.25,scale=1-j*.07
        const x=cx+scale*7*cos(a), y=cy+1+scale*4*sin(a)
        if(j===0)spark(x,y,2)
        else dot(x,y)
      }
      dot(cx,cy+1)
    })

    quest('stab','Zauberstab',24,(i,t)=>{
      const x=cx-9+round(1.5*sin(t)),y=3+round(cos(t))
      line(cx-18,h-1,x-2,y+2);line(cx-17,h-1,x-2,y+3)
      stamp(x-2,y-2,'..#../.#.#./#...#/.#.#./..#..')
      for(let j=0;j<3;j++){
        const k=(i+j*8)%24
        const u=(k+3)/27
        const tx=x+(w-x)*u,ty=y+(cy-y)*u+4*sin(PI*2*u+j*2.7)*u
        spark(tx,ty,k<5||k>20?1:2)
        for(let tail=2;tail<min(7,k+2);tail+=2){
          const a=u-tail/27
          dot(x+(w-x)*a,y+(cy-y)*a+4*sin(PI*2*a+j*2.7)*a)
        }
      }
      twinkle(cx-19,2,t)
    })

    quest('bogen','Volltreffer',28,i=>{
      const n=(i+8)%28
      const x=cx-14, target=cx+16
      const draw=n<=8?round(n*.625):n===9?-1:0
      const impact=n>=16&&n<19?1:0
      line(x,cy-5,x+4,cy-2);line(x+4,cy-2,x+4,cy+2);line(x+4,cy+2,x,cy+5)
      mirrors(s=>line(x,cy+5*s,x-draw,cy))
      stamp(target+impact-2,cy-5,'..##../.#..#./#....#/#.##.#/#.#.##/#.#.##/#.#.##/#.##.#/#....#/.#..#./..##..')
      if(n<=22){
        const a=n<=8?x+12-draw:min(target-1,x+7+3*(n-8))+impact
        line(a-9,cy,a,cy)
        mirrors(s=>{line(a-2,cy+2*s,a,cy);dot(a-9,cy+s)})
      }
      if(n>=16&&n<21)mirrors(s=>{
        const u=n-15
        line(target-4-u,cy+s*u,target-6-u,cy+s*(u+1))
      })
      if(n>20)mirrors(s=>{
        const u=(n-20)/8
        spark(target-5-u*9,cy+s*4*sin(PI*u),n<25?2:1)
      })
    })

    quest('ritter','Lanzenritt',24,(i,t)=>{
      const x=cx-10,bob=round(.5+.48*sin(3*t))
      // Rider, plume and lance move with the gallop.
      stamp(x+4,bob,'..####../##.####./...#..##/...####./..######/..####..')
      line(x+10,bob+4,x+25,bob+2);dot(x+24,bob+1)
      const y=h-6
      stamp(x,y-2,'..............#.#./.............#####/..########..###.###/.##############..###/##.###########...##./#..###########......')
      for(let j=0;j<4;j++){
        const a=t*3+PI*j*.55, foot=x+(j<2?5:12)
        const knee=foot+round(1.7*cos(a)),bottom=h-1-(sin(a)>0?1:0)
        line(foot,y+3,knee,h-2);line(knee,h-2,knee+2*cos(a),bottom)
      }
      line(x,y+1,x-5,y+2+round(sin(t*3)))
      for(let j=0;j<6;j++){
        const gravel=(j*8+w-round(i*w/24))%w
        if(gravel<x||gravel>x+16)dot(gravel,h-1)
      }
    })

    quest('grimoire','Zauberbuch',24,(i,t)=>{
      const b=h-1
      mirrors(s=>{
        line(cx,b-1,cx+3*s,b-3);line(cx+3*s,b-3,cx+11*s,b-4)
        line(cx+11*s,b-4,cx+11*s,b-1)
        line(cx+11*s,b-1,cx+3*s,b-1);line(cx+3*s,b-1,cx,b)
        line(cx+13*s,b-3,cx+13*s,b)
        twinkle(cx+17*s,cy+2*s,2*t+2*s)
      })
      for(let j=0;j<2;j++){
        const a=((i+j*12)%24)/24*PI
        const x=cx+10*cos(a),y=b-4-4*sin(a)
        line(cx,b-1,x,y);line(cx,b-2,x,y-1)
      }
      for(let j=0;j<3;j++){
        const k=(i+j*8)%24
        spark(cx+(j-1)*7+sin(t*2),4-k/5,k<12?1:2)
      }
    })

    quest('runen','Runensteine',24,(i,t)=>{
      for(let j=0;j<3;j++){
        const a=t+j*tau/3,x=cx+12*(j-1),y=1+round(sin(a))
        stamp(x-4,y,'.#######./#.......#/#.......#/#.......#/#.......#/#.......#/#.......#/#.......#/.#######.')
        const sign=['#...#/.#.#./..#../..#../..#..','..#../.#.#./#...#/.#.#./..#..','#.#.#/#.#.#/.###./..#../..#..'][j]
        stamp(x-2,y+2,sign)
        const k=(i+8*j)%24
        if(k<8){
          dot(x-3+k,y,0);dot(x+3-k,y+8,0)
          dot(x-4+k,y+1);dot(x+4-k,y+7)
        }
      }
      mirrors(s=>twinkle(cx+s*19,cy,t+s*2))
    },6)

    quest('festung','Burgtor',24,(i,t)=>{
      const base=h-3
      for(const s of [-1,1]){
        const x=cx+s*7
        stamp(x-2,base-7,'#.#.#/#####/.###./.#.#./.###./.#.#./.###./#####')
        line(x,base-7,x,base-8)
        line(x,base-8,x+4,base-8+sin(t*2))
        line(x,base,cx+s*12,base)
        line(cx+s*13,base,cx+s*16,base-2)
        line(cx+s*16,base-2,cx+s*20,base)
      }
      line(cx-4,base-4,cx+4,base-4)
      for(let j=-4;j<=4;j+=2)dot(cx+j,base-5)
      const gate=round(1.5+1.5*cos(t))
      for(let j=-3;j<=3;j+=2)line(cx+j,base-3,cx+j,base-gate)
      const y=base+1+round(.6+.6*sin(3*t))
      for(let j=0;j<w;j++)if((j+i)%6<3)dot(j,y+sin(j*.32+t)*.55)
      twinkle(4,cy-3,t)
      twinkle(w-6,cy-2,t+3)
    },6)

    quest('kerker','Kerkerwache',20,(i,t)=>{
      mirrors(s=>{
        const x=cx+s*15
        line(x,6,x,9);line(x-2,5,x+2,5)
        for(let j=0;j<4;j++){
          const dx=round(sin(4*t+j*.83+s)), y=4-j
          dot(x+dx,y)
          if(j<3)dot(x+1+dx,y)
          if(j<2)dot(x-1+dx,y)
        }
        line(cx+s*9,2,cx+s*9,h-1)
        line(cx+s*7,0,cx+s*9,2)
      })
      line(cx-6,0,cx+6,0)
      for(let x=-7;x<=7;x+=14)line(cx+x,3,cx+x,h-1)
      const x=cx-5+round(sin(t))
      stamp(x,2,'..#######../.#########./###########/##..###..##/##..###..##/.####.####./...#####.../...#.#.#...')
      if(i===14||i===15)line(x+2,5,x+8,5)
    },6)

    quest('karte','Schatzkarte',28,i=>{
      const x=cx-15+round(1.6*sin(i*PI/14))
      stamp(x-3,0,'.###/#.../#.##/#.#./#.#./#.#./#.#./#.#./#.##/#.../.###')
      stamp(x+30,0,'###./...#/##.#/.#.#/.#.#/.#.#/.#.#/.#.#/##.#/...#/###.')
      for(let j=0;j<2;j++){
        const y=j?9:1
        line(x+1,y,x+10,y);line(x+10,y,x+19,y+(j?1:-1));line(x+19,y+(j?1:-1),x+29,y)
      }
      stamp(x+23,3,'#...#/.#.#./..#../.#.#./#...#')
      const progress=(i+12)%28
      for(let j=0;j<min(21,progress+1);j+=2)dot(x+j+2,5+2*cos(j*.42))
      if(progress>=20){
        const d=progress-20
        mirrors(s=>{dot(x+25+s*(3+d/2),5);dot(x+25,5+s*(3+d/3))})
      }else spark(x+progress+2,5+2*cos(progress*.42),2)
    },6)

    quest('elfenwald','Elfenwald',24,(i,t)=>{
      mirrors(s=>{
        const x=cx+16*s
        line(x,2,x,h-1);line(x+s,1,x+s,h-1)
        for(let j=0;j<2;j++){
          line(x,4+j*3,x-4*s,1+j*3)
          line(x,6+j*2,x+4*s,3+j*2)
        }
        stamp(x-3,0,'..###../#######/###.###')
        const a=cx+s*10
        stamp(a-2,h-4,'.###./##.##/..#../.###.')
        twinkle(cx+8*s,cy-3,t+s)
      })
      const x=cx+round(4*sin(t)),y=cy+round(2*cos(t))
      if(sin(t*4)>0)stamp(x-4,y-2,'##.....##/.##.#.##./..#####../.##.#.##./....#....')
      else stamp(x-2,y-2,'#...#/#####/.###./#.#.#/..#..')
      for(let j=1;j<=4;j++)dot(cx+5*sin(t-.4*j),cy+3*cos(t-.4*j)+2)
    })

    quest('boss','Tiefenwächter',28,(i,t)=>{
      const lid=i===19?0:(i===18||i===20?1:3)
      for(let x=-7;x<=7;x++){
        const y=lid*(1-(x/7)**2)
        mirrors(s=>dot(cx+x,cy+s*y))
      }
      const iris=cx+round(3*sin(t))
      if(lid>1){line(iris,cy-1,iris,cy+1);dot(iris+1,cy)}
      for(const s of [-1,1])for(let j=0;j<3;j++){
        let a=cx+7*s,b=cy
        for(let k=1;k<=13;k++){
          const x=cx+(7+k)*s,y=cy+(j-1)*min(3,k)+sin(k*.55+2*t+j+s)*min(1.8,k*.5)
          line(a,b,x,y)
          if(k<5)dot(x,y-(j-1))
          a=x;b=y
        }
      }
    })

    quest('phoenix','Phönix',24,(i,t)=>{
      const lift=round(.6*sin(t))
      // Each primary feather follows the wing with a slight phase lag.
      mirrors(s=>{
        for(let j=0;j<4;j++){
          const len=18-j*3
          const endY=3+2*j-round(2.6*cos(t-j*.18))
          const x=cx+s*(j<2?7:5),y=4+j+lift
          line(cx,6+lift,x,y)
          line(x,y,cx+s*len,endY)
          if(j===0)line(cx,6+lift,x,y+1)
        }
        for(let j=0;j<3;j++)dot(cx+s*(17+j),9-j*3+sin(t+j))
      })
      stamp(cx-2,1+lift,'.#.../..##./.####/.##../.###./#####/.###./..#..')
      for(let j=-1;j<=1;j++)line(cx,7+lift,cx+3*j,h-1-abs(j))
    })
  }
})()
