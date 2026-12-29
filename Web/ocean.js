// Reef and open-water life, drawn in single-LED coordinates.
(() => {
  globalThis.drawOcean=({w,h,cx,cy,loop,dot,line,sprite,spark})=>{
    const {round,floor,min,max,sin,cos,abs,PI}=Math
    const sea=(id,name,paint,speed=7)=>loop('meer-'+id,name,speed,24,paint,'Unterwasser')
    const stamp=(x,y,p)=>sprite(x,y,p.split('/'))
    const both=paint=>{for(const s of [-1,1])paint(s)}
    function bubbles(x,i,count=3){
      for(let j=0;j<count;j++){
        const p=(i+floor(24*j/count))%24
        const u=x+round(1.7*sin(p*.52)),v=h-1-floor(p*h/24)
        if(p>10 && p<21 && !j)stamp(u-1,v-1,'.#/#.#/.#')
        else dot(u,v)
      }
    }
    function grass(x,t,l=6){
      for(let j=0;j<l;j++){
        const bend=sin(t+j*.6)
        dot(x+bend,h-1-j)
        if(j<l-2)dot(x+3-bend,h-1-j)
      }
    }
    function current(t){
      for(let j=0;j<8;j++){
        const x=(j*17+w*(1-t/(2*PI)))%w,y=j%2?h-1:0
        dot(x,y); if(j%3)dot(x+1,y)
      }
    }

    sea('hai','Riffhai',(i,t)=>{
      const x=cx-10+round(3*sin(t)),y=round(.5+.5*cos(t*2))
      stamp(x,y,'..........#/..........##/.........####/......###########/...##################/##################.####/..########.########/......####.###########/........###/........#')
      for(let j=0;j<3;j++)dot(x+13+j*2,y+5,0)
      const beat=round(1.3*sin(3*t))
      for(let j=0;j<6;j++){
        const tail=y+5+round(beat*j/6)
        dot(x-j,tail-round(.65*j));dot(x-j,tail+round(.52*j))
        if(j<4)line(x-j,tail-j*.45,x-j,tail+j*.35)
      }
      current(t)
    })
    sea('schildkroete','Meeresschildkröte',(i,t)=>{
      const x=cx-10+round(2*cos(t)),y=cy-3+round(sin(t))
      stamp(x,y,'.....#######/...###..#..###/..#..##.#.##..#....####/.##...#####...##..###.##/########################/..#############....###')
      for(const d of [1,12]){
        const v=1.6+1.5*sin(2*t+d)
        line(x+d+1,y+5,x+d-3,y+5+v)
        line(x+d+2,y+5,x+d-2,y+6+v)
      }
      grass(2,t);bubbles(w-4,i)
    },6)
    sea('seepferd','Seepferdchen',(i,t)=>{
      const x=cx-4+round(2*sin(t))
      stamp(x,0,'....#.#/...#####/..####.##/...#########/..####/...####/...####/....###/.....##/..#.##/..###')
      for(let j=0;j<3;j++)line(x+3,4+j,x-1+sin(t*4+j),3+j)
      grass(4,t,9);grass(w-10,t+2,7);bubbles(x+14,i)
      if(i===18)dot(x+6,2)
    },6)
    sea('manta','Mantarochen',(i,t)=>{
      const b=cy+round(sin(t))
      both(s=>{
        for(let k=0;k<19;k++){
          const r=k/19,a=b+round(3*r*sin(2*t-r*2))
          const u=cx+k*s,z=round(3*(1-r)**1.5)
          line(u,a-z,u,a+z)
          if(k>3 && k<9)dot(u,a+1,0)
        }
        line(cx+2*s,b-2,cx+3*s,b-4);dot(cx+s,b-1,0)
      })
      for(let j=0;j<6;j++)dot(cx+sin(t*2+j*.4),b+3+j)
      bubbles(2,i,2);bubbles(w-3,i+5,2)
    })
    sea('angler','Anglerfisch',(i,t)=>{
      const x=cx-12+round(sin(t)),y=4
      stamp(x,y,'......########/....#######..###/#..########..#####/###################/#..#########.#.#/....########/......###########')
      const tip=x+21+round(2*sin(t*2))
      line(x+10,4,x+13,1);line(x+13,1,tip-2,1);line(tip-2,1,tip,3)
      spark(tip,3,cos(t*3)>.4?2:1)
      const u=x+27+round(2*cos(t))
      stamp(u,4+round(sin(t*2)),'.##.#/####/.##.#')
      bubbles(4,i,2)
    })
    sea('kugel','Kugelfisch',(i,t)=>{
      const r=2+2*(1-cos(t))/2
      for(let j=-floor(r);j<=r;j++){
        const u=round(Math.sqrt(r*r-j*j)*1.7)
        line(cx-u,cy+j,cx+u,cy+j)
      }
      for(let k=0;k<12;k++){
        const a=k*PI/6
        dot(cx+1.7*(r+1)*cos(a),cy+(r+1)*sin(a))
        if(k%2===0)dot(cx+r*cos(a),cy+.6*r*sin(a),0)
      }
      const x=cx+round(1.6*r)
      stamp(cx-4-round(1.7*r),cy-2,'#./##/####/##/#')
      dot(x-2,cy-1,0);dot(x+2,cy+1)
      bubbles(cx+12,i);grass(3,t,5);grass(w-8,t+1,4)
    },6)
    sea('perle','Muschelperle',(i,t)=>{
      const open=round(2-2*cos(t))
      stamp(cx-10,h-4,'#####################/.###.###.###.###.###/...###############/......#########')
      stamp(cx-10,h-7-open,'.....###########/..###.##.#.##.#####/#####################')
      if(open>1){
        stamp(cx-2,h-4-open,'.###/##.##/#####/.###'.split('/').slice(0,open).join('/'))
        both(s=>spark(cx+s*14,4+round(sin(t*3+s)),open-1))
      }
      grass(2,t);grass(w-7,t+1)
    },6)
    sea('wal','Walgesang',(i,t)=>{
      const x=cx-11+round(2*cos(t)),b=h-7
      stamp(x,b,'..............########/...........#############/........#################/#####################.###/..######################/.....##############/.........###############')
      const y=b+round(1.5*sin(t*2))
      line(x,b+3,x-3,y);line(x-3,y,x-6,y-1);line(x-3,y,x,y-2)
      for(let j=0;j<8;j++){
        const q=((i+j*3)%24)/24
        dot(x+17+(j%2?1:-1)*q*(j%3+3),b-1-3*sin(q*PI))
      }
      line(x+16,b-1,x+16,b-2)
    },6)
    sea('riff','Korallenriff',(i,t)=>{
      for(let j=0;j<5;j++){
        const x=4+j*(w-8)/4,l=round(4+2*sin(t+j))
        line(x,h-1,x,h-l)
        both(s=>{
          line(x,h-3,x+3*s,h-5)
          const b=h-6+round(sin(t+j+s))
          line(x+3*s,h-5,x+3*s,b)
          dot(x+4*s,b)
        })
      }
      for(let k=0;k<3;k++){
        const x=(w+6)*((i/24+k/3)%1)-6
        stamp(x,1+round(sin(t*2+k)),'#.##/.####/#.##')
      }
    })
    sea('muraene','Muränenhöhle',(i,t)=>{
      stamp(0,h-8,'#####/########/##########/##...######/#......#####/.......####/........####/.......######')
      const u=round(23+6*sin(t))
      for(let j=0;j<u;j++){
        const y=7+round(1.7*sin(j*.36-t))
        line(j,y-1,j,y+1)
        if(j%4===0)dot(j,y,0)
      }
      const y=6+round(1.7*sin(u*.36-t))
      stamp(u-1,y-2,'.#######/####.#####/####.#.#/###')
      line(u,y+2,u+7,y+1+round(cos(t*2)))
      grass(w-7,t,7);bubbles(w-10,i,2)
    })
    sea('stern','Seesterne',(i,t)=>{
      for(let k=0;k<3;k++){
        const x=cx+(k-1)*14,y=cy+round(sin(t*2+k))
        for(let j=0;j<5;j++){
          const a=j*2*PI/5+t*.2+k
          for(let d=0;d<5;d++){
            const u=x+1.4*d*cos(a),v=y+d*sin(a)
            dot(u,v)
            if(d<3)dot(u-sin(a),v+cos(a))
          }
        }
        dot(x,y,0)
      }
    },6)
    sea('nautilus','Nautilus',(i,t)=>{
      const x=cx-5+round(2*cos(t))
      stamp(x-6,0,'....#####/..##.....##/.#..#####..#/#..#.....#..#/#.#..##..#..#/#.#.#.#..#..#/#.#..####..##/.#.#......#######/..#.######.###.###/...###########/......######')
      for(let j=0;j<4;j++)for(let k=0;k<10;k++)
        dot(x+11+k,6+j+1.5*sin(k*.55+2*t+j))
      bubbles(5,i);bubbles(10,i+7,2)
    },6)
    sea('taucher','Rifftaucher',(i,t)=>{
      const x=cx-9+round(3*sin(t)),y=cy-2
      stamp(x,y-1,'...########.....####/..##########...######/..............##....#/#####################/############...#####/......###')
      both(s=>{
        const k=y+3+s*(1.5+sin(t*3))
        line(x+2,y+2,x-4,k);line(x-4,k,x-8,k+s);line(x-6,k,x-9,k)
        line(x+9,y+3,x+14,y+3+s*3)
      })
      bubbles(x+24,i);grass(2,t,3)
    })
    sea('feuerfisch','Feuerfisch',(i,t)=>{
      const x=cx+round(3*sin(t))
      stamp(x-10,3,'......##.##.####/..#..###.##.#####/.##.####.##.##.###/########.##.#######/.##.####.##.####/..#...##.##.##')
      for(let j=-3;j<=3;j++)line(x+j*2,4,x+3*j+sin(t*2+j),1+cos(t*2+j))
      for(let j=-2;j<=2;j++)line(x+j*2,7,x+3*j+cos(t*2+j),9+sin(t*2+j))
      bubbles(4,i);bubbles(w-6,i+5)
    })
    sea('igel','Seeigel',(i,t)=>{
      for(let k=0;k<3;k++){
        const x=cx+14*(k-1),y=h-4
        for(let j=0;j<13;j++){
          const a=PI*j/12+.16*sin(2*t+j+k),r=5+sin(t*2+k+j)
          line(x,y,x+r*cos(a),y-r*sin(a))
        }
        stamp(x-3,y-1,'#######/#######/.#####')
        dot(x+1,y,0);dot(x-1,y,0)
      }
      bubbles(cx-7,i,2);bubbles(cx+7,i+4,2)
    })
    sea('robbe','Robbenball',(i,t)=>{
      const x=cx-4+round(3*sin(t)),b=h-7
      stamp(x,b,'..######/..#..###/..######/.....###/......#######.......#/#....###############/#####################')
      line(x+7,b+4,x+4+sin(t*3),b+6)
      // The ball leaves the nose on alternating sides and lands on the beat.
      const u=x+1-6*sin(t),v=(b-3)*(1-abs(sin(t)))
      stamp(u-2,v,'.###/#.#.#/.###')
      dot(u,b,1)
      for(let j=0;j<3;j++){
        const d=(i+4*j)%12
        dot(x+19-d*.65,b+5-3*sin(d*PI/12))
      }
      for(let j=0;j<5;j++){
        const p=1+j*3+sin(t*2+j)
        line(p,h-2+sin(t*2+j),p+1,h-2+sin(t*2+j))
      }
    })
  }
})()
