// Animal studies for the two badge sizes. One cycle is 24 frames.
// Each collection opens with two short stories, four shots apiece.
(() => {
  globalThis.drawHabitats = ({w,h,cx,cy,loop,dot,line,sprite,spark}) => {
    const {round,floor,max,min,sin,cos,abs,PI}=Math
    const base=h-1
    const collection=(prefix,category)=>(id,name,paint,speed=7)=>loop(prefix+'-'+id,name,speed,24,paint,category)
    const stamp=(x,y,p)=>sprite(x,y,p.split('/'))
    const both=draw=>{for(const s of [-1,1])draw(s)}
    const track=(x,i)=>(x+w-i*w/24)%w
    function ground(i){
      for(let j=0;j<7;j++){
        const x=track(6*j,i)
        dot(x,base);if(j%2)dot(x+1,base)
      }
    }
    function grass(x,t){
      for(let j=-1;j<2;j++)line(x,base,x+2*j+sin(t),base-3+abs(j))
    }
    function pine(x,y){
      line(x,y,x,y+9)
      for(let j=1;j<=3;j++)line(x-j,y+2*j,x+j,y+2*j)
    }
    function ripples(x,y,i){
      both(s=>{
        for(let j=0;j<2;j++){
          const a=(i+j*12)%24/24
          line(x+s*(2+8*a),y+a,x+s*(4+9*a),y+a)
        }
      })
    }
    function waves(t){
      for(let x=0;x<w;x++)if(cos(.8*x+t)>-.3)dot(x,base-1+sin(.8*x+t))
    }
    function call(x,y,i){
      for(let j=0;j<3;j++){
        const a=((i+j*8)%24)/24
        for(let k=-3;k<=3;k++)dot(x+10*a-k*k*.27,y+k*(.5+a))
      }
    }
    function feet(x,y,gap,t,stride,bottom=base-1){
      for(let j=0;j<4;j++){
        const a=t+PI*j+(j>1?1.7:0),u=x+(j>1?gap:0)+j%2
        const v=bottom-max(0,sin(a)*1.5),p=u+stride*cos(a)
        line(u,y,p,v);dot(p+1,v)
      }
    }
    function stars(i){
      for(const [x,y,j] of [[4,3,7],[9,7,5],[w-5,6,2],[w-10,2,9]])
        spark(x,y,[0,1,1,2,2,2,1,1,1,0,0,0][(i+j)%12])
    }
    const moon='.####/.##/##/##...#/.####'
    const heart='.#.#/#####/.###/..#'
    const dog=collection('hund','Hunde')
    const muzzle='##/.#####/.##.####/..#####/..###'
    const bone='##......##/##########/##......##'
    function wag(x,y,t){
      line(x,y,x-3,y-1+sin(t))
      line(x-3,y-1+sin(t),x-5,y-2+2*sin(t))
    }
    function pup(x,y,t){
      stamp(x,y+3,'.###########/############/.##########')
      stamp(x+9,y,muzzle)
      wag(x,y+4,3*t)
      feet(x+1,y+5,7,2*t,2.4,y+7)
    }
    dog('slalom','Stangenslalom',(i,t)=>{
      const x=cx-9+round(2*cos(2*t)),y=1+round(sin(2*t))
      for(let j=0;j<4;j++){
        const u=track(j*w/4,i)
        if(j%2)line(u,1,u,6)
        line(u-2,base-1,u+2,base-1)
      }
      pup(x,y,t)
      for(let j=0;j<4;j+=2){
        const u=track(j*w/4,i)
        for(let k=1;k<base;k++){dot(u-1,k,0);dot(u+1,k,0);dot(u,k)}
      }
      ground(i)
    })
    dog('huerde','Sprung über die Hürde',(i,t)=>{
      const q=(1-cos(t))/2,x=cx-8+2*sin(t)
      pup(x,base-8-2*q,t)
      const u=track(0,i)
      both(s=>line(u,base-4,u+s*3,base))
      line(u-3,base-4,u+3,base-4)
      ground(i)
    })
    dog('frisbee','Frisbee im Flug',(i,t)=>{
      const y=round(2+2*cos(t)),x=round(cx-12-5*cos(t))
      stamp(x,y+2,'.##########/###########/.#########')
      stamp(x+8,y,muzzle)
      both(s=>line(x+5+s*4,y+4,x+5+s*(6-2*cos(t)),y+6))
      wag(x,y+3,3*t)
      const d=max(0,11-i)
      stamp(x+15+d,y+2-min(2,d),i%4<2?'.#####/#######':'#######')
      ground(i)
    })
    dog('knochen','Knochen als Belohnung',(_,t)=>{
      const x=cx-12,b=base-9
      stamp(x,b,'.........###/........######/........##.#####/........#######/.......####/..#########/.##########/########..##/#######...##/#########.###')
      wag(x+1,b+7,3*t)
      stamp(x+15+round(3+3*cos(t)),b+3+sin(t),bone)
      stamp(x-7,1+sin(t),heart)
    })
    dog('leine','An der Leine',(i,t)=>{
      const x=cx-4,y=1+sin(t*2)
      pup(x,y,t)
      for(let j=0;j<21;j++)dot(x+9-j,y+3-j*.17+sin(j*PI/20)*(3+cos(t)))
      line(cx-17,0,cx-17,4);line(cx-17,4,x-11,1)
      ground(i)
    })
    dog('stock','Stöckchen holen',(i,t)=>{
      // The return run is seen head-on. A branch far wider than the pup
      // rocks about the bite point, and the ears trail each footfall.
      const x=cx+round(2*sin(t)),y=round((1-cos(2*t))*.55)
      for(const s of [-1,1]){
        const ear=x+s*6
        line(x+s*4,y+1,ear,y)
        const fall=round(1+sin(2*t-.6+s*.3))
        line(ear,y,ear+s*3,y+fall+1)
        line(ear+s,y+2,ear+s*3,y+fall+1)
        line(ear+s*2,y+2,ear+s*2,y+fall+2)
        const u=(i+(s+1)*3)%12
        line(x+s*(13+u),4+u*.5,x+s*(14+u),4+u*.5)
        stamp(x+s*3-1,base-1-Number(s*sin(2*t)>0),'###/#.#')
      }
      stamp(x-5,y,'...#####.../.#########./###########/##..###..##/###########/.###...###./..###.###..')
      if(i===9||i===10)line(x-4,y+3,x+4,y+3)
      const grip=y+7,tilt=1.6*sin(t+.4)
      line(x-15,grip-tilt,x+15,grip+tilt)
      line(x+10,grip+tilt*.66,x+13,grip+tilt-3)
      line(x-12,grip-tilt*.8,x-15,grip-tilt-2)
      line(x-2,grip+1,x+2,grip+1)
    })
    dog('see','Hundepaddeln',(i,t)=>{
      const x=cx-9+round(3*sin(t)),y=2+cos(t*2)
      stamp(x,y+3,'..##########/#############')
      stamp(x+9,y-1,muzzle);wag(x,y+4,3*t)
      for(let j=0;j<4;j++){
        const a=t*3+PI*j,u=x+(j<2?2:10)
        line(u,y+4,u+3*cos(a),8+sin(a))
      }
      waves(t*2);ripples(x+5,6,i)
    })
    dog('schuetteln','Pitschnass',(i,t)=>{
      const x=cx+round(2*sin(4*t))
      stamp(x-5,0,'..#######/.#########/###.###.###/###########/.###...###/..###.###/...#####')
      both(s=>{
        line(x+s*4,1,x+s*8,3+3*cos(4*t+s))
        line(x+s*4,2,x+s*8,4+3*cos(4*t+s))
        line(cx+2*s,6,cx+3*s,base)
        for(let k=0;k<5;k++){
          const a=(i+k*5)%24/24
          dot(cx+s*(8+a*(10+k)),3+k-3*sin(a*PI)+a*a*5)
        }
      })
    })
    dog('dackel','Dackelparade',(i,t)=>{
      const x=cx-14
      stamp(x+23,2,muzzle)
      stamp(x,5,'.##########################/###########################/.#########################')
      wag(x,6,3*t);feet(x+1,7,21,t*3,2);ground(i)
    })
    dog('pudel','Pudel beim Friseur',(i,t)=>{
      const x=cx-10
      stamp(x,0,'.............####/............######/............###.####/............#######/.####......######/#################/.####......#####/..#.........#/..#.........#/.###.......###/.###.......###')
      line(x,5,x-3,2);stamp(x-5,0,'.###/#####/.###')
      const d=1.6+1.5*cos(3*t)
      both(s=>{
        line(cx+16,5,cx+11,5+s*d)
        line(cx+16,5,cx+18,5-s*d)
        stamp(cx+18,4-s*d,'##/#.#/##')
      });spark(4,7,1+i%3)
    })
    dog('bulldogge','Schnarchende Bulldogge',(i,t)=>{
      const k=round(.5+.5*cos(t*2))
      stamp(cx-9,1+k,'.##............##/.####........####/.################/##################/###...######...###/###.###....###.###/.#####..##..#####/..##....##....##/..##############')
      stamp(cx+11+i*.32,7-i*.3,'###/.#/###')
      both(s=>line(cx+10*s,base,cx+6*s,base))
    },6)
    dog('korb','Welpenkorb',(i,t)=>{
      for(let j=-1;j<2;j++){
        const y=round(2+2*sin(t+j*2))
        stamp(cx-4+j*10,y,'#......#/##.##.##/########/##.##.##/.######/..#..#')
      }
      for(let j=0;j<4;j++)for(let x=-16+j;x<16-j;x++)dot(cx+x,base-3+j,+(j===0||j===3||(x+j)%3!==0))
      both(s=>line(cx+16*s,base-3,cx+19*s,base-6))
    })
    dog('jaulen','Heulen im Mondschein',(i,t)=>{
      stamp(8,2,'.......###/......####/......###/.....####/....#####/..#######/.######.#/#######.#/#######.###')
      line(15,4,20,1+sin(2*t));line(16,5,21,4-cos(2*t))
      line(8,base,3,base-1)
      call(23,4,i);stamp(w-9,0,moon)
    })
    dog('wuff','Wuff!',(i,t)=>{
      stamp(cx-16,0,'#....##/##..###/###########/#############/####.###########/###########..###/.##############/..######/..######/..#######/.########')
      const y=8-cos(3*t)
      line(cx-9,7,cx-1,y);line(cx-10,8,cx-2,y+1)
      call(cx+3,6,i);call(cx+11,6,i+5)
    })
    dog('pfote','Gib Pfötchen',(_,t)=>{
      stamp(6,1,'........#.#/.......#####/.......##.###/.......####/......####/...#######/..#######/.########/#########/##########')
      const v=7+2*cos(t)
      for(let j=0;j<6;j++){
        const y=8-j*.7+sin(t*3-j*.5)
        dot(7-j,y);dot(7-j,y+1)
      }
      line(14,6,22,v);line(14,7,22,v+1)
      stamp(21,v,'###/###')
      line(22,9,w-9,9);line(w-9,9,w-1,5);line(w-8,10,w-1,7)
      spark(25,4,1+round(1-cos(t)))
    })
    dog('tunnel','Raus aus dem Tunnel',(i,t)=>{
      stamp(0,1,'###############/....#....#...##/#...#....#..##/#...#....#..##/#...#....#..##/#...#....#..##/#...#....#..##/....#....#...##/###############')
      const x=round(10-16*cos(t))
      pup(x,1+sin(2*t),t)
      for(let k=0;k<12;k++)for(let y=2;y<9;y++)dot(k,y,+(k%5===3))
      grass(w-4,t);ground(i)
    },8)
    dog('schnueffeln','Auf der Fährte',(i,t)=>{
      stamp(9,3,'.##########/#############/.##############/..##.....##.####')
      stamp(21,4+sin(2*t),muzzle)
      wag(9,4,t*3);feet(11,6,7,2*t,2)
      for(let j=0;j<4;j++)stamp(track(j*w/4,i),base-j%2,'##/#')
      for(let j=0;j<3;j++)dot(30+2*j,7+sin(t*2+j))
    })
    dog('spuren','Pfoten im Schnee',i=>{
      for(let j=0;j<4;j++){
        const k=(i+j*6)%24,x=cx-20+j*11
        if(k<19)stamp(x,j%2?5:0,'....#/.##...#/####.#/####..#/.##.#')
        else dot(x+3,3+4*(j%2))
        dot(track(j*12,i),k%11)
      }
    })
    dog('graben','Buddelkönig',(i,t)=>{
      stamp(cx-9,2,'.#####/########/.##########/..##..########/.##.....###.###/.##......#######/###.......#####')
      wag(cx-9,4,3*t)
      line(cx+2,7,cx-2+4*cos(3*t),base)
      for(let j=0;j<8;j++){
        const q=((i+j*3)%24)/24
        dot(cx-3-q*(15+j),base-1-(3+j)*sin(q*PI))
      }
      line(1,base,cx-2,base);line(cx+8,base,w-1,base)
    })
    dog('regen','Unter dem Schirm',(i,t)=>{
      const x=cx-3+sin(t)
      stamp(x-12,0,'........########/....################/..####################/######...######...######')
      line(x,3,x,9)
      stamp(x+3,4,muzzle);stamp(x-4,7,'.###########/############/#.#.....#.#')
      wag(x-4,8,2*t)
      for(let j=0;j<12;j++){
        const y=(i+j*7)%12
        dot(j%2?3+j*.8-y*.2:w-2-j*.9-y*.2,y)
      }
    })
    dog('brett','Rollender Terrier',(i,t)=>{
      stamp(cx-11,7,'#....................#/.####################/....##..........##/....##..........##')
      const x=cx-8+2*sin(t)
      stamp(x+8,0,muzzle);stamp(x,3,'.###########/############/##.....##/##.....##')
      wag(x,4,3*t);ground(i)
    },8)
    dog('tau','Tauziehen',(_,t)=>{
      const x=round(3*sin(t))
      both(s=>{
        const u=cx+x+s*8
        stamp(u-2,1,'#...#/##.##/#####/#.#.#/#####')
        line(u,5,u+8*s,6);line(u,6,u+8*s,7)
        line(u+8*s,6,u+11*s,3+2*cos(3*t))
        line(u,6,cx+11*s,base);line(u+8*s,7,cx+18*s,base)
        line(u,5,cx+x,6+sin(t*2))
      })
      stamp(cx+x-1,5+sin(t*2),'###/.#/##')
    })
    dog('lupe','Spürnase',(_,t)=>{
      stamp(3,0,'.#####/.##########/.###.########/..###############/..###########..##/...#############/...######/..#######/..######')
      const x=cx+5+round(5*cos(t))
      stamp(x-4,1,'..#####/.#.....#/#.......#/#.......#/#.......#/.#.....#/..#####/......##/.......##/........##')
      stamp(cx+3,3,'#.#/.#/###')
      for(let j=0;j<3;j++)dot(37+j*3,6+2*sin(t+j))
    })
    dog('schlitten','Huskygespann',(i,t)=>{
      stamp(0,4,'..#####/########/########/.#....#/##########/..........#')
      pup(cx,1+sin(2*t),t)
      line(8,6,cx+9,5+sin(2*t));line(8,7,cx+9,6+sin(2*t))
      for(let j=0;j<8;j++)dot(track(j*9,i),((j*7+i)%12))
      ground(i)
    },8)
    dog('zeitung','Morgenzeitung',(i,t)=>{
      const y=round(1+sin(2*t))
      stamp(cx-7,y,'.##.........##/###############/###.#######.###/###############/###..#####..###')
      stamp(cx-12,y+5,'.######################/#..#...#..##..#......#.#/#.##.#.#####..######.#.#/.######################')
      both(s=>line(cx+s*6,y+4,cx+s*8,base))
      ground(i)
    })

    const forest=collection('wald','Waldtiere')
    const squirrel='..###.......#.#/.#####.....####/##..##....##.###/##..#....######/##.....######/.##...########/..#########..##/.....######/.....#######'
    const nut='.###/#####/.###/..#'
    const bear='..##.....##/.###########/############/###.####.###/.##########/.###....###/..###..###/...######'
    const trout='#....####/##.####.###/###########/#...#####'
    function trunk(x){
      line(x,0,x,base);line(x+4,0,x+4,base);line(x+4,4,x+10,1)
      for(let j=0;j<3;j++)line(x+2,j*4,x+2,j*4+1)
    }
    forest('eichhorn','Eichhörnchen im Haselstrauch',(i,t)=>{
      trunk(0);stamp(cx-9,1+sin(t),squirrel)
      line(4,base,cx+8,base);line(cx+8,base,w-2,base-3)
      line(w-4,0,cx+9,1)
      const q=min(1,i/14)
      const x=cx+12-5*q,y=q*q*5
      stamp(x,y,nut);grass(w-4,t)
      if(i>10){
        line(cx+4,7,x+1,y+1+sin(3*t))
        for(let j=0;j<3;j++)dot(x+5+j*2,y+sin(t*3+j)*2)
      }
    })
    forest('nuss','Nussknacker im Wald',(i,t)=>{
      stamp(cx-7,0,'.##........##/.###......###/##############/#..########..#/##############/.#####..#####/..##########/..###....###/.###......###/####......####')
      stamp(cx-3,6+cos(t*3),nut)
      both(s=>{
        line(cx+5*s,8,cx+2*s,8+cos(t*3))
        const q=(i%8)/8
        stamp(cx+s*(7+11*q),7-6*sin(PI*q),'##/#')
      })
    })
    forest('vorrat','Vergrabener Vorrat',(i,t)=>{
      stamp(3,base-8,squirrel)
      const y=min(7,i*.6),d=round(4*max(0,sin(t/2)))
      stamp(cx-2,y,nut);line(cx-7,6,cx-3,6+sin(t*3))
      for(let j=0;j<3;j++)both(s=>line(cx+s*(d+j),base-2+j,cx+s*(10+j),base-2+j))
      grass(w-5,t)
    })
    forest('hoehle','Kuschelhöhle im Stamm',(_,t)=>{
      both(s=>{
        for(let y=0;y<h;y++)line(cx+s*(12-(y-5)**2/5),y,cx+s*14,y)
        line(cx+s*14,6,cx+s*21,2)
      })
      stamp(cx-8,3+sin(t)*.55,'...####...#..#/.########.####/###....#######/##.###.####..##/##..##########/.############/..##########')
      stamp(cx+4+3*cos(t),.5+.5*sin(t),'###/.#/###')
      both(s=>dot(cx+17*s,6+3*sin(2*t+s)))
    },5)
    forest('baer','Braunbär am Fluss',(i,t)=>{
      const x=cx-15
      stamp(x,1+cos(t), '...........##.##/..########.#####/.############.####/#################/##############/.###########')
      feet(x+1,6,9,2*t,2)
      stamp(w-10,base-2,'##.###/######/#.###');waves(t)
      pine(3,0)
    })
    forest('lachs','Lachse am Wasserfall',(i,t)=>{
      for(let j=0;j<9;j++){
        const x=6+j
        for(let y=2;y<base;y++)if((y+24-i+3*j)%6>1)dot(x+y*.43,y)
      }
      line(0,1,16,1)
      const q=i/24
      stamp(w-11-18*q,base-9*sin(PI*q),'.####....#/##.#####.##/###########/..#####...#')
      waves(t*2)
    })
    forest('fang','Pranken im Wasser',(i,t)=>{
      stamp(4,0,bear)
      const x=cx-10+7*sin(t/2),y=4+5*sin(t/2)
      line(10,6,x,y);line(11,7,x+1,y);stamp(x-1,y-1,'####/####/#.#')
      stamp(cx+4+8*cos(t),6+sin(2*t),trout)
      ripples(cx,9,i)
    })
    forest('mahl','Fisch zum Frühstück',(i,t)=>{
      stamp(cx-6,0,bear)
      const y=round(6+cos(3*t))
      stamp(cx-5,y,i<14?trout:'#.#.#.#/###########/#.#.#.#')
      both(s=>{
        line(cx+8*s,base,cx+5*s,y+1)
        stamp(cx+6*s-2,y,'####/####/####')
        grass(cx+16*s,t+s)
      })
    })
    forest('fuchs','Fuchssprung',(i,t)=>{
      const x=cx-8+4*sin(t),y=1+2*cos(t)
      stamp(x,y,'..........#..#/..........####/.###########.####/###############/.##########')
      stamp(x-9,y+1+sin(t*2),'########/.######.##/..#########')
      feet(x,y+4,9,2*t,3,y+7);ground(i);grass(track(3,i),t)
    })
    forest('hase','Hase im Klee',(_,t)=>{
      const y=3+sin(t*2)
      stamp(cx-9,4,'..##########/.############/##############/#############/.####..#####/..######....##')
      stamp(cx,y,'#######/#####.##/.########')
      both(s=>line(cx+2+s,y,cx+s*4+2*sin(2*t),0))
      grass(6,t);grass(w-6,t+1)
      line(cx+7,y+2,cx+11,base);stamp(cx+9,5+sin(t*3),'##.##/.###')
    })
    forest('igel','Igelkugel',(i,t)=>{
      const x=cx-7+8*cos(t)
      for(let j=0;j<18;j++){
        const a=t*3+j*PI/9
        line(x,6,x+(6+j%2)*cos(a),6+(4+j%2)*sin(a))
      }
      const d=max(0,cos(t))*6
      if(d>1)stamp(x+3+d,6,'###/##.###/#######')
      ground(i);grass(w-5,t)
    })
    forest('hirsch','Hirsch im Morgengrauen',(_,t)=>{
      stamp(cx-4,3,'#......#/########/.#.##.#/..####/..####/...##')
      both(s=>{
        const x=cx+s*13+2*sin(t),lift=round(1+s*cos(t))
        line(cx+s*2,4,x,2+lift);line(x,2+lift,x+2*s,lift)
        for(let j=1;j<=3;j++)line(cx+s*3*j,4-j*.55+lift*j/4,cx+s*(3*j+2)+sin(t),lift*j/4)
        line(cx+s,8,cx+4*s,base)
        pine(cx+s*19,1)
      })
    })
    forest('reh','Rehkitz auf der Lichtung',(i,t)=>{
      stamp(11,2,'..##########/.###.###.###/##.###.######/.###########/..#.#....#.#/..#.#....#.#/..#.#....#.#/..#.#....#.#')
      const y=4+3*sin(t)
      line(22,4,27,y);line(22,5,27,y+1)
      stamp(26,y-1,'#..#/####/##.###/.#####')
      for(let j=0;j<3;j++)grass(31+j*4,t+j)
      dot(10,2+sin(2*t))
    })
    forest('dachs','Dachs am Bau',(_,t)=>{
      stamp(5,2,'..#############/.##..........##/##............##/##............##/##............##/##............##/##............##/##............##/##............##')
      stamp(12+7*sin(t),4,'...###########/.#########....##/##############.###/###########....###/.########..###/..###.##...##/..###.##...##')
      grass(w-5,t)
    })
    forest('waschbaer','Waschbär beim Spülen',(i,t)=>{
      stamp(cx-7,0,'##..........##/####......####/.############/##...####...##/#..#..##..#..#/.#...####...#/..####..####/...########')
      both(s=>{line(cx+s*5,7,cx+s*2,8+sin(t*3+s));stamp(cx+2*s-1,8+sin(t*3+s),'###/###')})
      ripples(cx,base-1,i);waves(t)
    })
    forest('biber','Biber fällt einen Baum',(i,t)=>{
      stamp(6,2,'........##.#/.......#####/.....####.###/...##########/..#######..#/.######.###/#######/.#######/..#######')
      line(7,8,1,9+sin(t))
      const q=max(0,min((i-6)/12,(24-i)/6))
      for(let j=0;j<4;j++)line(20+j,7,20+j+10*q,7-9*cos(q*PI/2))
      stamp(19,8,'######/######/######')
      for(let j=0;j<4;j++)dot(25+j*2,4+3*sin(t*3+j))
    })
    forest('frosch','Frosch auf dem Seerosenblatt',(i,t)=>{
      const y=4-4*abs(sin(t))
      stamp(cx-5,y,'.###...###/.#.#...#.#/###########/.#########/.##.....##')
      both(s=>{line(cx+s*4,y+3,cx+s*7,6);line(cx+s*7,6,cx+s*4,8)})
      line(cx-10,9,cx+10,9);ripples(cx,9,i);waves(t)
    })
    forest('otter','Otter mit Kieselstein',(_,t)=>{
      stamp(6,4,'..#...#/.#######/##.###.##/.###.###/..###################/....########################')
      const x=cx+4*cos(t),y=4-3*abs(sin(t))
      stamp(x-2,y,'.###/#####/.###')
      both(s=>line(cx+s*4,8,cx+s*4+2*cos(t),5+s*sin(t)))
      waves(2*t)
    })
    forest('wildschwein','Keiler im Unterholz',(i,t)=>{
      stamp(cx-12,2,'...########....#..#/..############.####/.###############.###/######################/.#################..##')
      stamp(cx+6,3+sin(2*t),'....#/...##/####')
      feet(cx-10,6,12,2*t,3);ground(i)
      for(let j=0;j<3;j++)grass(track(j*14,i),t+j)
    })
    forest('maulwurf','Maulwurfshügel',(_,t)=>{
      const y=round(2+2.5*cos(t))
      stamp(cx-6,y,'...######/..########/.###.##.###/#####..#####/.##########/..########')
      both(s=>stamp(cx+s*7-2,y+3,'#.#.#/#####/.###'))
      for(let j=0;j<4;j++)line(cx-8-j*3,base-3+j,cx+8+j*3,base-3+j)
      grass(3,t)
    })
    forest('luchs','Luchs im Dickicht',(i,t)=>{
      stamp(cx-9,0,'#...............#/.#.............#/.###.........###/.###############/..#############/.##...#####...##/####.#######.####/.################/..######.#######/...####...#####/....##########')
      if(i%12<2)both(s=>line(cx-1+4*s,5,cx-1+6*s,5))
      both(s=>{for(let j=0;j<4;j++)line(cx+s*(10+j*3),base,cx+s*(8+j*4)+sin(t+j),3+j)})
    })
    forest('maus','Waldmaus und Beere',(_,t)=>{
      const x=cx-10+4*sin(t)
      stamp(x,3,'.......###/......#####/..#########/.########.###/###############/.##########/..##....###')
      for(let j=0;j<10;j++)dot(x-j,8+sin(t*2-j*.6))
      stamp(cx+9,6,'.###/#####/#####/.###')
      line(cx+11,6,cx+15,2+sin(t));stamp(cx+15,1+sin(t),'####/###')
    })
    forest('marder','Baummarder auf dem Ast',(i,t)=>{
      trunk(0);line(4,9,w-1,9)
      const x=cx-8+9*sin(t)
      stamp(x,2,'.............#.#/.............###/..############.##/##################/.############')
      feet(x+1,6,9,2*t,2,8)
      for(let j=0;j<9;j++)line(x-j,4+2*sin(t*2+j*.4),x-j,5+2*sin(t*2+j*.4))
    })
    forest('salamander','Feuersalamander',(_,t)=>{
      for(let j=0;j<32;j++){
        const y=5+2*sin(t*2+j*.39),u=cx-16+j
        line(u,y,u,y+min(3,j*.21))
        if(j>11&&j%3===0)dot(u,y+1,0)
        if(j===15||j===25)both(s=>line(u,y+1,u+2*sin(t*2+s),y+1+s*4))
      }
      stamp(cx+14,4+2*sin(t*2+12),'.####/###.##/######/.####')
    })
    forest('haseohr','Lauscher im Farn',(_,t)=>{
      both(s=>{
        const x=cx+s*(6+3*sin(t+s))
        for(let j=-1;j<2;j++)line(cx+3*s+j,7,x+j,0)
        line(cx+3*s,7,x,2)
        for(let j=2;j<6;j++)grass(cx+4*s*j,t+j)
      })
      stamp(cx-6,6,'..########/.##########/##.######.##/############/.####..####')
    })

    const bug=collection('insekt','Insekten')
    const hexagon='..###/.#...#/#.....#/#.....#/.#...#/..###'
    const leaf='...#####/.######/###..##/..###'
    function flower(x,y,t){
      const u=x+round(sin(t))
      line(x,base,u,y+1)
      line(x,base-1,x+3,base-3)
      stamp(u-3,y-2,'..###/##.#.##/##...##/##.#.##/..###')
    }
    function bee(x,y,t){
      stamp(x,y,'..##.##.###/.###.######.##/####.##.###.###/..##.##.#####')
      dot(x+11,y+1,0);dot(x+12,y+1,0)
      for(let j=0;j<2;j++){
        const u=x+j*6,v=y-2+1.5*sin(4*t)
        line(x+6,y,u,v);line(x+6,y,u+2,v-1);line(u,v,u+2,v-1)
      }
    }
    bug('biene','Biene im Anflug',(i,t)=>{
      const x=cx-13+6*sin(t)
      for(let j=1;j<=6;j++)dot(x-2*j,6+sin(t*2-j*.6))
      bee(x,5+sin(2*t),t);flower(w-6,5,t)
    })
    bug('pollen','Pollenhöschen',(i,t)=>{
      flower(cx+7,5,t)
      const x=cx-12+2*cos(t)
      bee(x,4,t)
      line(x+12,7,cx+6,5)
      stamp(x+5,7,'###/###')
      for(let j=0;j<5;j++){
        const p=(i+j*5)%24/24
        dot(cx+7-14*p,5-5*sin(p*PI)+3*p)
      }
    })
    bug('wabe','Goldene Waben',(i,t)=>{
      for(let j=-2;j<=2;j++){
        const x=cx+j*8,y=2+(j%2?2:-2)
        stamp(x-3,y,hexagon)
        const f=round(2+2*sin(t-j))
        for(let k=0;k<f;k++)line(x-1,y+4-k,x+1,y+4-k)
        if(!j||abs(j)===2)stamp(x-3,y+7,hexagon)
      }
    })
    bug('honig','Honig tropft',(i,t)=>{
      // A bead stretches from the moving honey dipper, then lands in the jar.
      const x=cx+round(4*sin(t)),p=(i%12)/12
      stamp(cx-8,4,'.####.....####/.#...........#/#.............#/#.............#/#.............#/#.............#/.#############')
      stamp(x-3,0,'.#####/##.#.##/.#####')
      line(x+3,1,w-4,0)
      const y=2+5*p*p
      if(p<.5)line(x,2,x,y)
      stamp(x-1,y,' # /###')
      for(let j=-6;j<=5;j++)line(cx+j,8+.5*sin(j*.7+t*2),cx+j,9)
      grass(6,t);spark(10,4,round(2+sin(t)))
    })
    function ant(x,y,t){
      stamp(x,y,'..###...##..###/.#####.#########/..###...##..###')
      line(x+13,y,x+12,y-2);line(x+14,y,x+16,y-2)
      for(let k=0;k<3;k++){
        const u=x+6+2*k,v=u+2*sin(t*3+k*3)
        line(u,y+2,v,y+4);dot(v+1,y+4)
      }
    }
    bug('spaeher','Ameise auf Futtersuche',(i,t)=>{
      ant(cx-15+4*sin(t),base-5,t)
      line(cx+8,base,w-5,0)
      stamp(cx+9,3+sin(t),leaf);stamp(w-9,1,leaf)
      ground(i)
    })
    bug('schnitt','Biss für Biss',(i,t)=>{
      stamp(cx-16,2,'..##..###/.#########/#####.#####/###########/.#########/..#######')
      const a=round(1+cos(3*t))
      for(const s of [-1,1]){
        line(cx-8,5+s,cx-3,5+s*(2+a))
        line(cx-3,5+s*(2+a),cx,5+s*a)
      }
      for(let j=0;j<10;j++){
        const start=j===0||j===9?10:round((i/24)*(5-abs(5-j)))
        line(cx+start,j,cx+17-abs(5-j),j)
        dot(cx+6+j, j,0)
      }
    })
    bug('bruecke','Ameisenbrücke',(i,t)=>{
      for(let j=0;j<5;j++){
        const x=cx-18+j*8,y=6+round(.6*sin(t+j))
        stamp(x,y,'###.#.##/########/#..#..#')
      }
      both(s=>line(cx+15*s,base,cx+21*s,6))
      for(let j=0;j<2;j++){
        const x=track(j*w/2,24-i)
        stamp(x,4,'###.##/######');stamp(x-2,0,leaf)
      }
    })
    bug('bau','Blatttransport',(i,t)=>{
      for(let j=0;j<5;j++)line(w-12-j*2,base-4+j,w-1,base-4+j)
      const x=round(-18+(w+8)*i/24)
      ant(x,5,t);stamp(x+6,0,leaf)
      line(x+10,3,x+11,5)
      for(let j=0;j<3;j++)for(let k=0;k<4;k++)dot(w-11+k,base-j,0)
    })
    bug('marien','Siebenpunkt im Gras',(_,t)=>{
      const x=cx-9+round(9*sin(t))
      stamp(x,1,'...########/..##########/.###..###..##/##############/##.####.#########/#####.####.###.###/##################')
      for(let j=0;j<5;j++)line(x+2+j*3,7,x+2+j*3+sin(t*3+j),9)
      line(1,base,w-2,base-1);grass(3,t)
    })
    bug('raupe','Raupe im Gänsemarsch',(i,t)=>{
      let x=6
      for(let j=0;j<9;j++){
        const y=5+2*cos(t*2-j*.8)
        stamp(x,y,j===8?'.#..#/#####/###.##/#####':'.###/#####/.###')
        dot(x+2,y+3)
        x+=3.2+.65*sin(2*t-j*.8)
      }
      ground(i)
    })
    bug('kokon','Schlupf aus der Puppe',(i,t)=>{
      line(cx-14,0,cx+14,0)
      const opening=min(1,max(0,(i-2)/9))
      stamp(cx-2,1,'.###/#####/#.#.#/#####/#.#.#/.###')
      const x=cx+round(w*max(0,(i-15)/12)),y=8-round(4*opening)
      const span=round(opening*(6+4*sin(3*t)))
      both(s=>{
        line(cx+s,5,cx+s*(1+3*opening),7)
        for(let j=1;j<=span;j++){
          const r=j/span
          line(x+s*j,y-3*r,x+s*j,y+sin(r*PI)*2)
          if(j<span-1&&j>span*.6)dot(x+s*j,y-1,0)
        }
        line(x,y,x+2*s,y-2)
      })
      line(x,y,x,y+3)
    })
    bug('gluehwurm','Glühwürmchennacht',(i,t)=>{
      for(let j=0;j<7;j++){
        const x=4+j*6+2*sin(t+j),y=4+3*sin(2*t+j*2)
        spark(x,y,max(1,round(1+1.6*cos(2*t+j))))
        dot(x-2,y-1)
        grass(2+j*7,t+j)
      }
    },6)
    bug('mantis','Gottesanbeterin',(_,t)=>{
      const x=cx-3
      stamp(x,0,'##....##/########/.######/..####')
      line(x+3,3,x,7);line(x,7,x-12,9);line(x-2,6,x-13,8)
      both(s=>{
        line(x-5,7,x-6+s*6,base)
        const u=cx+10*s,v=1+3*(1+sin(t*2+s))
        line(cx,5,cx+6*s,8);line(cx+6*s,8,u,v)
        line(u,v,u+5*s,v+2)
      })
    })
    bug('libelle','Libelle im Schilf',(_,t)=>{
      const x=cx-13+5*sin(t),y=5+sin(t*2)
      stamp(x,y-1,'.............#####..###/##.##.##.##.###########/..............#####.###')
      for(const s of [-1,1])for(let j=0;j<2;j++){
        const v=y+s*(2+1.5*sin(t*4+j))
        line(x+16,y,x+j*6,v);line(x+16,y,x+j*6+3,v+s)
      }
      both(s=>line(cx+19*s,base,cx+s*18+sin(t),4));waves(t)
    },8)
    bug('grille','Grillenkonzert',(i,t)=>{
      stamp(8,3,'..........###/.........#####/..##########.##/##############/.##########')
      line(20,4,27,0);line(20,4,22,0)
      const x=14+3*sin(t*3)
      line(10,7,x,2);line(x,2,7,base);line(17,7,21,base)
      call(26,5,i);grass(4,t)
    })
    bug('springer','Heuschreckensprung',(i,t)=>{
      const x=cx-8+8*sin(t),y=5-4*abs(sin(t))
      stamp(x,y,'..........####/.###########.##/###############/....########')
      line(x+8,y+2,x+4,y-1);line(x+4,y-1,x-4,base-5*abs(sin(t)))
      line(x+12,y+2,x+15,y+4)
      grass(track(4,i),t);ground(i)
    })
    bug('hirschkaefer','Hirschkäferduell',(_,t)=>{
      both(s=>{
        const x=cx+s*(13+2*cos(t))
        stamp(x-6,3,'.##########/############/############/.##########')
        for(let j=-1;j<2;j++)line(x+3*j,6,x+4*j+sin(t*3+j),9)
        for(let k of [-1,1]){
          line(x-s*5,5+k,x-s*10,5+k*4)
          line(x-s*10,5+k*4,x-s*13,5+k*2)
          dot(x-s*9,5+k*2)
        }
      })
    })
    bug('motten','Motte im Laternenlicht',(_,t)=>{
      stamp(cx-5,0,'...####/##########/.#......#/.#......#/.#......#/.#......#/.#......#/.#......#/##########/..######')
      spark(cx,5,round(2+sin(3*t)))
      const x=cx+16*cos(t),y=5+3*sin(2*t)
      both(s=>line(x,y,x+s*4,y-2*sin(t*4)))
      stamp(x-1,y,'###/.#')
    })
    bug('muecke','Stechmücke auf Kurs',(_,t)=>{
      const x=cx-11+6*sin(t),y=4+sin(t*2)
      stamp(x,y,'##........###/.##......####/..########.##/....######')
      line(x+12,y+1,x+20,y+4)
      for(let j=0;j<3;j++){
        line(x+7+j,y,x+1+j*3,y-2-2*sin(4*t))
        line(x+8,y+2,x+4+j*4,base)
      }
    },8)
    bug('ohrwurm','Ohrwurm mit Zange',(_,t)=>{
      for(let j=0;j<7;j++)stamp(cx-8+j*3,4+sin(t*2-j*.6),'##/###/##')
      both(s=>{
        for(let j=0;j<3;j++)line(cx+j*3,5,cx+j*3+2*cos(t*3+j),5+4*s)
        line(cx+11,5,cx+17,5+s*2)
        line(cx-8,5,cx-13,5+s*4)
        line(cx-13,5+s*4,cx-18,5+s*(2+2*cos(t*2)))
      })
    })
    bug('rollkaefer','Mistkäfer bergauf',(i,t)=>{
      const x=cx+5
      stamp(x-5,0,'..#######/.#########/###########/###########/###########/###########/###########/.#########/..#######')
      for(let j=0;j<4;j++)dot(x+3*cos(t+j*1.57),4+3*sin(t+j*1.57),0)
      stamp(cx-14,4,'.###.#####/###########/###.#######/.#########')
      feet(cx-12,7,4,t*3,2)
      line(cx-5,7,cx+1,3);ground(i)
    })
    bug('wasser','Wasserläufer',(i,t)=>{
      const x=cx+5*sin(t)
      stamp(x-5,2,'.......###/###########/.########')
      both(s=>{
        for(let j=0;j<3;j++){
          const u=x+s*(6+j*3+2*sin(t*2+j))
          line(x-1+s*2,4,u,7+j)
          dot(u+s,7+j)
        }
        ripples(x+s*9,9,i)
      })
    })
    bug('zikade','Singzikade',(i,t)=>{
      stamp(cx-4,0,'###...###/#########/.#######/..#####/..#####/...###/...###/....#')
      both(s=>{
        const x=cx+s*(8+3*cos(t*4))
        line(cx+s*2,2,x,9);line(cx+s*3,3,x+3*s,7)
        line(x,9,x+3*s,7)
        line(cx+s*3,4,cx+s*4,9)
      })
      call(cx+12,5,i);grass(4,t)
    })
    bug('wespe','Wespentaille',(_,t)=>{
      const x=cx-13+4*sin(t),y=4+sin(t)
      stamp(x,y,'..##.##.##....####...###/.###.##.###..#########.##/####.##.############.####/..##.##.##....####..####')
      for(let j=0;j<3;j++)line(x+15,y+2,x+11+j*4,y+5+sin(3*t+j))
      const v=y-2+2*sin(t*4)
      line(x+15,y,x+4,v);line(x+15,y,x+6,v-1)
      line(x+22,y,x+27,y-2)
    })
    bug('schwarm','Mückenschwarm',(_,t)=>{
      for(let j=0;j<17;j++){
        const x=cx+(7+j*.7)*cos(t+j*5),y=4+3*sin(t*2+j*3)
        dot(x,y);dot(x+1,y+sin(4*t+j))
      }
      for(let j=0;j<7;j++)grass(j*7,t+j)
    })

    const bird=collection('vogel','Vögel')
    function nest(x){
      for(let j=0;j<4;j++){
        line(x-11+j*2,base-3+j,x+11-j*2,base-3+j)
        if(j>0)for(let k=-2;k<3;k++)dot(x+j+3*k,base-3+j,0)
      }
      both(s=>line(x+s*9,base-3,x+s*14,base-5))
    }
    function gull(x,y,t){
      both(s=>{
        const u=x+5*s,v=y-2*sin(t)
        line(x,y,u,v);line(x,y+1,u,v+1)
        line(u,v,x+11*s,y-3*sin(t-.7))
      })
      stamp(x-2,y-1,'.###/#####/..#')
    }
    function chick(x,y,t){
      stamp(x,y,'.####/######/###.####/.#####')
      line(x+4,y+3,x+7,y+3+sin(t*3))
    }
    bird('nest','Zweig fürs Nest',(i,t)=>{
      const x=cx-16+4*sin(t),y=2+cos(t)
      stamp(x,y,'........###/#.....###.###/.##########/..#######')
      line(x+4,y+2,x+2,y-2*sin(t*3))
      line(x+7,y+3,x+18,y+1)
      line(x+15,y+2,x+17,y+4)
      nest(cx+4);trunk(w-5)
    })
    bird('ei','Ein Ei bekommt Risse',(i,t)=>{
      const x=cx-5+round((.6+i/18)*sin(3*t))
      stamp(x,0,'...####/..######/.########/##########/##########/##########/.########/..######')
      for(let j=0;j<min(7,floor(i/3));j++)dot(x+5+round(sin(j*2)),j,0)
      nest(cx);stars(i)
    })
    bird('kueken','Küken schlüpft',(i,t)=>{
      const y=round(4+3*cos(t))
      chick(cx-3,y,t)
      stamp(cx-6,5,'#..##...##.#/############/.##########')
      both(s=>{
        const q=sin(t/2)
        stamp(cx+s*(3+11*q)-2,5-5*sin(t/2),'###/#.#')
      })
      nest(cx)
    })
    bird('abflug','Flügge',(i,t)=>{
      const p=min(1,max(0,(i-5)/17))
      const x=9+round((w-2)*p*p),y=4-2*sin(PI*p)+max(0,4-i)
      chick(x,y,t);nest(12)
      const v=y+1-3*sin(4*t)
      line(x,y+2,x-6,v);line(x+2,y+2,x-5,v-1)
      line(29,base-1,w-1,base-3)
    })
    bird('moewe','Möwe im Wind',(i,t)=>{
      gull(cx,4+sin(t),2*t)
      for(let j=0;j<2;j++)stamp(track(7+j*21,i),1+j*6,'..###/######')
      waves(t)
    })
    bird('schwarm','Fischschwarm von oben',(i,t)=>{
      const u=cx+6*sin(t)
      for(const s of [-1,1]){
        line(u,3,u+s*5,1+sin(2*t))
        line(u+s*5,1+sin(2*t),u+9*s,1.5+sin(2*t-.7))
      }
      for(let j=0;j<5;j++){
        const x=track(j*w/5,i),y=6+sin(t+j*2)
        stamp(x,y,'###..#/#######/###..#')
        dot(x+1,y+1,0);dot(x+6,y+(i+j)%3)
      }
      for(let x=0;x<w;x++)if(cos(.8*x+t)>0)dot(x,base)
    })
    bird('pelikan','Pelikan beim Schöpfen',(i,t)=>{
      stamp(7,4,'#.........##/.###########/..##########/...#########/....#######')
      line(17,5,20,1);line(18,6,21,1)
      const x=21+round(2*sin(t)),y=1+2*max(0,sin(t))
      stamp(x-2,y-1,'.####/##.##/#####')
      line(x+1,y+1,x+15,y+1);line(x+1,y+1,x+9,y+3+2*sin(t));line(x+9,y+3+2*sin(t),x+15,y+1)
      if(i<14)stamp(x+7,2+round(5*(1-i/14)),'###.#/#####')
      waves(t)
    })
    bird('satt','Fisch fürs Junge',(i,t)=>{
      stamp(2,2,'...........####/..........##.###/#.........#####/.###########/..##########/...#########/.......#..#')
      const d=min(1,i/15)
      line(16,4,26,4+2*sin(t/2))
      line(16,5,23,6+sin(t/2))
      stamp(23+6*d,5+2*d,'###.#/#####')
      stamp(w-13,5+sin(2*t),'...####/.###.###/########/..########/....######')
      line(w-13,7,27,6+sin(t*3))
      waves(t)
    })
    bird('kolibri','Kolibri am Nektar',(_,t)=>{
      const x=cx-11+2*sin(t),y=4+sin(2*t)
      stamp(x,y,'.......####/.########.##/###########/.######')
      line(x+11,y+1,cx+10,5);line(x,y+2,x-6,y+5)
      const v=y-3*sin(t*4)
      line(x+5,y+2,x-3,v);line(x+2,y+2,x-1,v-1);line(x-3,v,x-1,v-1)
      flower(cx+13,5,t)
    },8)
    bird('specht','Specht bei der Arbeit',(i,t)=>{
      trunk(cx+4)
      const x=cx-9+round(2*sin(4*t))
      stamp(x,0,'..###/.######/####.###/..#####')
      line(x+6,3,x+11,3);line(cx-6,6,x+2,3)
      stamp(cx-11,4,'....######/...#########/..########/..####..#####/.####/##')
      for(let j=0;j<4;j++)dot(cx+10+j*3,3+3*sin(t*2+j))
    })
    bird('kuckuck','Kuckucksuhr',(i,t)=>{
      both(s=>{
        line(cx,0,cx+s*10,3);line(cx+s*8,3,cx+s*8,9)
        line(cx+s*8,9,cx,9)
      })
      const x=cx-6+4*sin(t)
      stamp(x,3,'..####/.###.###/##########/.######/..#..#')
      if(i<12)call(cx+10,5,i)
      else line(cx-4,9,cx+4,9)
      line(cx,9,cx+5*cos(2*t),base)
    })
    bird('eisvogel','Eisvogel im Sturzflug',(i,t)=>{
      const x=cx+7*cos(t),y=3-3*cos(t)
      stamp(x-5,y,'#......../.#######/..###.###/...######/......##')
      line(x+2,y+4,x+5,y+7);line(x-1,y+3,x-8,y+1+2*sin(3*t))
      ripples(cx-6,9,i);waves(t)
    })
    bird('reiher','Graureiher im Schilf',(_,t)=>{
      stamp(9,4,'########/.##########/..#######')
      const x=cx+2+4*sin(t),y=2-2*cos(t)
      line(17,5,17,2);line(17,2,x,y)
      stamp(x-2,y,'.####/##.##/######');line(x+3,y+1,x+10,y+2)
      both(s=>line(15+s,6,15+2*s,base))
      grass(w-7,t);waves(t)
    })
    bird('taube','Brieftaube unterwegs',(i,t)=>{
      const x=cx-10,y=3+sin(2*t)
      stamp(x,y,'.............####/..#.........###.###/...#############/..############/##.....######')
      line(x+9,y+2,x+2,y-2*sin(t*3));line(x+12,y+2,x+3,y-3*sin(t*3))
      stamp(x+6,y+4,'########/#.#..#.#/#..##..#/########')
      for(let j=0;j<3;j++)line(2+j*2,1+j*3,6+j+sin(t*3),1+j*3)
    })
    bird('schwalbe','Schwalben am Draht',(_,t)=>{
      line(0,7,w-1,7)
      for(let j=0;j<4;j++){
        const x=4+j*10,y=3-2*max(0,sin(t+j*1.6))
        stamp(x,y,'...###/..######/.####/#####')
        both(s=>line(x+1,y+3,x+s*2,y+6))
      }
    })
    bird('adler','Adler über den Gipfeln',(i,t)=>{
      const x=cx+3*cos(t)
      both(s=>{
        for(let j=0;j<6;j++){
          const v=1+j*.73+2*sin(t+j*.11)
          line(x+s*2,4,x+s*(19-j),v)
        }
        line(x,4,x+s*3,7)
        line(cx+s*15,5,cx+s*9,base);line(cx+s*15,5,cx+s*21,base)
      })
      stamp(x-2,1,'.###/##.###/#####/#####')
    },6)
    bird('fasan','Fasan mit Federkleid',(i,t)=>{
      stamp(cx,1,'........###/.......##.###/.......###/.#########/##########/.########')
      for(let j=0;j<3;j++)line(cx+3,4+j,cx-17+j*3,2+j*2+sin(t+j))
      feet(cx+3,6,2,t*2,2.5);ground(i)
    })
    bird('elster','Diebische Elster',(i,t)=>{
      stamp(cx-11,1,'...........###/..........##.###/.........#######/......###...##/....#########/..##########/##....#...#/......#...#')
      const x=cx+3+5*sin(t),y=5+sin(t*2)
      line(cx+2,3,x,y)
      stamp(x,y,'.####/##..##/.####');spark(x+7,y,1+i%3)
      line(3,base-1,w-3,base-1)
    })
    bird('rabe','Rabenruf',(i,t)=>{
      stamp(8,0,'.......#####/......#######/.....#####.####/....##########/...#########/.##########/##########/##..###.##/#....#...#')
      line(20,3,27,3-sin(3*t));line(19,4,26,5+sin(3*t))
      call(29,5,i);line(0,9,cx+2,9)
    })
    bird('ente','Entenfamilie',(i,t)=>{
      for(let j=0;j<3;j++)stamp(2+j*9,5+sin(t+j),'....##/....###/######/.####')
      stamp(w-14,2+sin(t+3),'........####/.......##.####/.......#####/##.....###/.##########/..########')
      waves(t*2)
    })
    bird('kauz','Kauz mit großen Augen',(i,t)=>{
      stamp(cx-10,0,'...##############/.##################/####################/####################/####################/####################/####################/.########..########/..########..######/...##############/.....##########')
      both(s=>{
        const x=cx+4*s
        for(let j=-2;j<3;j++)for(let k=-2;k<3;k++)if(j*j+k*k<8)dot(x+j,4+k,0)
        if(i>17&&i<21)line(x-2,4,x+2,4)
        else {
          line(x+1.6*sin(t),3+cos(2*t),x+1.6*sin(t),5+cos(2*t))
          dot(x+1.6*sin(t)-1,4+cos(2*t))
        }
        pine(cx+s*17,1)
        spark(cx+s*13,2,1+Number(cos(2*t+s)>.5))
      })
    })
    bird('spatz','Sandbad der Spatzen',(i,t)=>{
      for(let j=-1;j<2;j++){
        const x=cx+j*13,y=4+2*sin(t*3+j*2)
        chick(x,y,t)
        line(x+2,y+2,x-4,y+sin(4*t+j)*2)
        for(let k=0;k<4;k++)dot(x-3+k*3,base-2-2*cos(t*3+j+k))
      }
      ground(i)
    })
    bird('strauss','Kopf im Sand',(_,t)=>{
      stamp(5,2,'..########/.##########/############/.##########/..########/..#....#/..#....#/..#....#')
      const y=5+4*cos(t)
      line(15,4,19,1);line(19,1,25,y);line(16,4,20,1)
      stamp(24,y,'.###/##.###/.###')
      for(let j=0;j<3;j++)line(20-j,base-2+j,w-4,base-2+j)
      grass(w-4,t)
    })
    bird('pinguin','Pinguin auf dem Bauch',(i,t)=>{
      const x=cx-10+3*cos(t)
      stamp(x,2,'.............#####/............###.####/.#####################/###############/..##..........##/....###########')
      line(x+12,5,x+5,5+3*sin(t*2))
      line(x+2,6,x-5,4+sin(t*3));ground(i)
      for(let j=0;j<4;j++)dot(x-3-j*2,8+sin(t*3+j))
    })
    bird('kiwi','Kiwi im Farn',(_,t)=>{
      stamp(cx-14,2,'...#######/..#########/.############/##############/############/.#########')
      const x=cx+2+3*sin(t),y=3+2*sin(t)
      stamp(x-3,y,'.#####/###.###/######')
      line(x+3,y+1,x+10,base)
      both(s=>{line(cx-8+2*s,7,cx-8+3*s,base);grass(cx+18*s,t)})
    })

    const farm=collection('hof','Bauernhof')
    function wheat(x,t){
      const u=x+round(1.5*sin(t))
      line(x,base,u,2)
      for(let j=0;j<3;j++)both(s=>line(u,j*2+3,u+1.6*s,j*2+2))
      dot(u,1)
    }
    function wheel(x,y,t){
      stamp(x-2,y-2,'.###/#...#/#...#/#...#/.###')
      line(x-cos(t),y-sin(t),x+cos(t),y+sin(t))
    }
    farm('korn','Reifes Weizenfeld',(_,t)=>{
      for(let j=-2;j<=2;j++)wheat(cx+8*j,t+j*.8)
    })
    farm('ernte','Mähdrescher',(i,t)=>{
      stamp(3,0,'########...######/.######....#....#/..##########....#/...###############/..################/..######.....######/..#...##.###.#######')
      wheel(8,base-3,3*t);wheel(17,base-3,3*t)
      for(let j=0;j<5;j++){
        const a=3*t+2*PI*j/5
        line(25,6,25+4*cos(a),6+3*sin(a))
      }
      line(21,8,31,9)
      for(let j=0;j<3;j++)wheat(34+j*8-(i%8),t)
      ground(i)
    })
    farm('muehle','Windmühle am Feldrand',(_,t)=>{
      stamp(cx-5,1,'....###/...#####/..#######/.#########/...#####/..##...##/..##...##/.#########/.###...###/####...####')
      for(let j=0;j<4;j++){
        const a=t+j*PI/2
        line(cx,4,cx+13*cos(a),4+5*sin(a))
        line(cx+5*cos(a),4+2*sin(a),cx+12*cos(a)-2*sin(a),4+5*sin(a)+cos(a))
      }
      wheat(4,t);wheat(w-4,t+1)
    },6)
    farm('brot','Frisches Ofenbrot',(i,t)=>{
      const x=cx-13
      stamp(x,4,'....##################/..#####..#####..#####.###/.#####..#####..#####.#####/##########################/##########################/.########################/..######################')
      for(let j=0;j<3;j++)for(let k=0;k<4;k++)dot(x+6+7*j+sin(t*2+k+j),k)
      line(1,base,w-2,base)
    })
    farm('kuh','Kuh auf der Weide',(_,t)=>{
      stamp(9,2,'..#############/.####..#####..##/###.....####..###/###...###########/.#######..#####/..#.#.....#..#/..#.#.....#..#/..#.#.....#..#')
      const y=2+2*sin(t)
      stamp(24,y,'#......#/########/##.##.##/.######/##.##.##/.######')
      line(10,4,5,6+2*sin(2*t))
      for(let j=0;j<3;j++)grass(31+j*5,t+j)
    })
    farm('melken','Milch im Eimer',(i,t)=>{
      stamp(cx-10,0,'####################/.##################/...##############/....###......###/....###......###')
      for(let j=0;j<2;j++){
        const x=cx-5+j*9,q=(i+6*j)%12
        stamp(x-2,3+q/6,'#####/####');line(x,5,x,5+q/3)
      }
      stamp(cx-9,6,'##################/#................#/.#..............#/.#..............#/..##############')
      for(let j=-6;j<=5;j++){
        const level=1-cos(t)+.5*sin(t*3+j*.8)
        if(level>0)line(cx+j,9,cx+j,9-level)
      }
      both(s=>{
        const p=((i+3*s+6)%12)/12
        stamp(cx+s*(10+6*p),8-5*sin(PI*p),'#./##')
      })
    })
    farm('milchwagen','Milchwagen',(i,t)=>{
      const x=cx-15
      stamp(x,0,'...##############/..################..######/.##################.#....##/.#######..#########.#....###/.######....########.########/..######..########..###########/...##############..############/###.....##############.....####')
      wheel(x+5,8,3*t);wheel(x+24,8,3*t)
      ground(i)
    })
    farm('glas','Ein Glas Milch',(i,t)=>{
      // The glass is replaced by the next one after the stream stops.
      const travel=round(22*(1-cos(PI*max(0,i-15)/9)))
      for(const x of [cx+travel,cx+travel-44]){
        stamp(x-3,2,'..#############/.#.............#/.#.............#/.#.............#/.#.............#/.#.............#/.#.............#/..#...........#/...###########')
        if(x>=cx)for(let j=0;j<min(6,(i-2)/2);j++)line(x,8-j,x+10,8-j)
      }
      const lift=round(2*min(1,i/4,(24-i)/6))
      stamp(cx-18,2-lift,'##########/###########/##..#######/#########')
      if(i>1&&i<16){
        line(cx-8,3-lift,cx+1,1)
        line(cx+1,1,cx+1,8-min(5,floor(i/2)))
      }
      spark(w-5,3,1+round(1+sin(t)))
    })
    farm('hahn','Hahnenschrei',(i,t)=>{
      stamp(cx-15,0,'..........#.#/##..##....####/.#####...##.###/..#####..######/.############/..###########/.###########/....#######/.....#..#/.....#..#/....##..##')
      line(cx-2,3,cx+3,3-sin(3*t));line(cx-2,4,cx+3,4+sin(3*t));call(cx+6,4,i)
      line(2,base,w-2,base)
    })
    farm('huhn','Henne pickt Körner',(i,t)=>{
      stamp(7,2,'##..#/#####/...#########/..############/..############/...##########/.....#....#/....##...##')
      const y=3+3*sin(t*2)
      line(18,6,23,y+1);line(18,5,23,y)
      stamp(22,y,'#.#/###/##.##/####')
      for(let j=0;j<6;j++)dot(25+j*3,base-j%2)
      grass(w-4,t)
    })
    farm('ferkel','Ferkel im Matsch',(i,t)=>{
      const x=cx-10,y=1+sin(2*t)
      stamp(x,y,'...........##...##/...########.##.###/..################/.############.######/#################.#.#/.####################/..###........###/..###........###')
      stamp(x-4,y+1,'.##/#..#/..###')
      for(let j=0;j<5;j++)both(s=>{
        const q=((i+j*5)%24)/24
        dot(cx+s*(10+q*10),base-(j+2)*sin(q*PI))
      })
      waves(t)
    })
    farm('esel','Esel mit langen Ohren',(_,t)=>{
      stamp(cx-7,3,'.############/##############/###.######.###/.############/..##########/.##..####..##/.############/..##########')
      both(s=>{
        const x=cx+s*(8+3*sin(t*2+s))
        for(let j=-1;j<2;j++)line(cx+s*4+j,4,x+j,0)
        grass(cx+s*16,t)
      })
    })
    farm('schaf','Schaf überm Zaun',(i,t)=>{
      const x=cx-8+5*sin(t),y=2+2*cos(t)
      stamp(x,y,'..###.###.##/.#############/.##########..###/#############.###/.###############/..###.###.##')
      feet(x+3,y+4,6,t*2,2,y+7)
      const u=track(0,i)
      both(s=>line(u+s*4,base-3,u+s*4,base));line(u-5,base-2,u+5,base-2)
      ground(i)
    })
    farm('herde','Hütehund bei der Arbeit',(i,t)=>{
      const x=2+2*sin(t)
      stamp(x,2,'........#.#/#......####/.########.##/..########/..##....##')
      feet(x+2,6,5,t*2,2)
      for(let j=0;j<3;j++)stamp(cx-4+j*9,2+1.5*sin(t*2+j*2),'..##/######/#####.#/########/.#####/.#..#')
      ground(i)
    })
    farm('pferd','Pferd im Galopp',(i,t)=>{
      const x=cx-10,y=1+sin(t*2)
      stamp(x,y,'.............#.#/............#####/...........###.###/.############...####/#############/.###########')
      feet(x+1,y+5,9,t*2,4)
      for(let j=0;j<7;j++)line(x-j,y+4+sin(t*2+j*.4),x-j,y+5+sin(t*2+j*.4))
      ground(i)
    },8)
    farm('ziege','Bergziege auf dem Fels',(_,t)=>{
      const dx=round(4*sin(t)),dy=round(abs(sin(t*2)))
      stamp(cx-11+dx,2-dy,'.#...........##/..############.##/.#############.####/..##########...###/...#.#....#.#...#/...#.#....#.#/..##.#....#.#')
      for(let j=0;j<2;j++)line(cx+dx+2+j,3-dy,cx+dx-3+3*j+sin(t),0)
      for(let j=0;j<3;j++)line(cx-10-j*3,base-2+j,cx+5+j*3,base-2+j)
      line(cx+5+dx,6-dy,cx+5+dx+sin(t*2),8-dy);grass(w-5,t)
    })
    farm('traktor','Traktor mit Anhänger',(i,t)=>{
      stamp(1,1,'....................########..##/###############.....#.....#...##/###############.....#.....#...##/.#############.....#########.######/..###########.....##################/..#.#######.#.....##################')
      for(const x of [6,13,22,34])wheel(x,8,3*t)
      line(13,7,21,7);ground(i)
      for(let j=0;j<3;j++)dot(28-j*2,j+sin(t*2+j))
    })
    farm('heu','Heu auf der Gabel',(_,t)=>{
      const x=cx-6+3*sin(t),y=2+2*cos(t)
      stamp(x-8,y,'..#.###..####..#/#################/##.######.#######/#################/##.#####.#######')
      for(let j=-1;j<=1;j++)line(x+6,y+5,x-8,y+5+j)
      line(x+6,y+5,w-4,base)
      for(let j=0;j<4;j++)dot(x+3*j,base-1+sin(t*3+j))
    })
    farm('silo','Korn ins Silo',(i,t)=>{
      stamp(6,0,'....####/..########/.##########/#..........#/#..........#/#..........#/#..........#/#..........#/.##########/..#......#/..#......#')
      for(let j=0;j<floor(2.5-2.5*cos(t));j++)line(8,7-j,15,7-j)
      line(12,2,22,2);line(22,2,w-4,base)
      for(let j=0;j<7;j++){
        const q=(i+3*j)%24/24
        dot(22+q*(w-26),1+7*q)
        dot(12,3+4*q)
      }
    })
    farm('ballen','Strohballen rollt',(i,t)=>{
      const x=cx+9*sin(t)
      for(let j=0;j<90;j++){
        const a=j*.17+t*2,r=1+j*.05
        dot(x+1.3*r*cos(a),5+r*sin(a))
      }
      for(let j=0;j<2;j++)wheat(3+j*7,t)
      ground(i)
    })
    farm('scheune','Scheunentor öffnet sich',(_,t)=>{
      const gap=round(4-4*cos(t))
      both(s=>{
        line(cx,0,cx+s*17,4);line(cx+s*15,4,cx+s*15,base)
        line(cx,4,cx+s*15,4)
        line(cx+s*gap,4,cx+s*gap,base)
        line(cx+s*gap,base,cx+s*15,4);line(cx+s*gap,4,cx+s*15,base)
      })
      if(gap>4)stamp(cx-4,5,'#......#/########/##.##.##/.######/##.##.##/.######')
    })
    farm('fass','Regentonne',(i,t)=>{
      stamp(4,0,'############/##..##..###/..........#')
      line(14,2,cx,2);line(cx,2,cx,5)
      stamp(cx-6,4,'#############/#..#..#..#..#/#############/#..#..#..#..#/#..#..#..#..#/#############/.###########')
      for(let j=0;j<12;j++){
        const y=(i+j*7)%12
        if(abs(cx-j*4)>7||y<3)dot(j*4-y*.2,y)
      }
      both(s=>dot(cx+s*(2+3*sin(t)),3+sin(t*3)))
    })
    farm('gaense','Gänsemarsch',(i,t)=>{
      for(let j=0;j<3;j++){
        const x=cx-20+j*14,y=1+sin(2*t+j)
        stamp(x,4,'########/.########/..######')
        line(x+7,5,x+8,y);stamp(x+7,y,'###/#.###')
        for(let k=0;k<2;k++)line(x+5,6,x+5+2*cos(3*t+PI*k+j),9-max(0,sin(3*t+PI*k+j)))
      }
      ground(i)
    })
    farm('hufeisen','Glückliches Hufeisen',(i,t)=>{
      const x=cx-7+2*sin(t)
      stamp(x,0,'####......####/####......####/.##........##/###........###/#.#........#.#/###........###/###........###/.###......###/.#.########.#/..##########/....######')
      stars(i)
    })
    farm('butter','Butter stampfen',(_,t)=>{
      const y=round(1.5+1.5*sin(2*t))
      stamp(cx-5,y,'###########/....###')
      line(cx,y,cx,7)
      stamp(cx-8,4,'#################/.#..#...#...#..#/.###############/..#.#...#...#.#/..#.#...#...#.#/..#############/...###########')
      both(s=>{for(let j=0;j<4;j++)dot(cx+s*(7+3*j),5-j*sin(t*2+j*.4))})
    })
  }
})()
