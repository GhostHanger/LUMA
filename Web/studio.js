(() => {
  globalThis.drawStudio = ({w,h,cx,cy,loop,dot,line,sprite,spark}) => {
    const {round,floor,abs,cos,sin,PI}=Math, tau=2*PI
    const motion=(id,name,n,paint,speed=7)=>loop(id,name,speed,n,paint,'Studio')
    const center=cx-.5,mid=(h-1)/2
    motion('dna','Doppelhelix',24,(_,t)=>{
      for(let x=0;x<w;x++){
        const d=4.4*cos(x*.29-t),p=4.4*cos((x-1)*.29-t)
        for(const s of [-1,1])line(x-1,mid+p*s,x,mid+d*s)
        if(x%3===0)line(x,mid-d,x,mid+d)
      }
    })
    motion('tunnel','Neontunnel',24,(_,t)=>{
      const x=center+sin(t)*4,y=mid+cos(t)*1.5
      for(let j=0;j<4;j++){
        const size=Math.pow(2,((j+3*t/tau)%4)-3)
        const a=size*cx,b=size*cy
        for(const s of [-1,1]){
          line(x-a,y+s*b,x+a,y+s*b)
          line(x+s*a,y-b,x+s*a,y+b)
        }
      }
      for(const s of [-1,1])for(const v of [-1,1])
        line(x+s*4,y+v,x+s*w,y+v*h)
    })
    motion('cube','Drahtwürfel',24,(_,t)=>{
      const vertices=[]
      for(let k=0;k<8;k++){
        const u=(k&1?1:-1)*3,v=(k&2?1:-1)*3,z=(k&4?1:-1)*3
        vertices.push([center+1.6*(u*cos(t)+z*sin(t)),mid+v*.93+(z*cos(t)-u*sin(t))*.42])
        for(const mask of [1,2,4])if(k&mask)line(...vertices[k],...vertices[k-mask])
      }
      for(const dx of [-16,16])spark(center+dx,mid,round(1.5+sin(2*t+dx)))
    })
    motion('iris','Blickkontakt',24,(i,t)=>{
      const lid=i===19?0:i===18||i===20?2:4
      for(const k of [-1,1]){
        const x=cx+k*10
        for(let a=-8;a<=8;a++){
          const r=lid*Math.sqrt(1-(a/8)**2)
          for(const d of [1,-1])dot(x+a,cy+d*r)
          for(let b=-3;b<=3;b++)if(abs(b)<r&&(a-round(sin(t)*4))**2+b*b<=8)dot(x+a,cy+b)
        }
        if(lid>2)dot(x+round(sin(t)*4)-1,cy-1,0)
      }
    },6)
    motion('disk','Plattenteller',20,(_,t)=>{
      for(let x=0;x<w;x++)for(let y=0;y<h;y++){
        const a=x-cx,b=y-cy,r=Math.hypot(a,b)
        if(r<1.6||abs(r-5)<.51||r<4.2&&abs(sin(t-Math.atan2(a,b)))<.5)dot(x,y)
      }
      for(const s of [-1,1])for(let f=0;f<5;f++){
        const x=cx+s*(8+f*3),level=1.6*(1+sin(f*1.5+3*t))
        line(x,cy-level,x,cy+level)
      }
    })
    motion('infinity','Endlosschleife',32,(_,t)=>{
      // Two comets meet at the crossing. Dots outline the rest of the track.
      const point=a=>[center+17*cos(a),mid+4*sin(2*a)]
      for(let j=0;j<36;j++)dot(...point(j*tau/36))
      for(const a of [t,t+PI]){
        spark(...point(a),2)
        for(let j=0;j<10;j++)
          line(...point(a-j*.12),...point(a-(j+1)*.12))
      }
    },7)
    motion('wuerfel','Würfelglück',24,(i,t)=>{
      for(let j=0;j<3;j++){
        const k=(i+j*8)%24
        const n=k<10?(k*5+j*3)%6+1:[5,6,3][j]
        const x=cx-14+j*14, y=cy-(k<10?round(sin(k*PI/5)):0)
        for(const s of [-1,1]){
          line(x-3,y+4*s,x+3,y+4*s);line(x+4*s,y-3,x+4*s,y+3)
          if(n>1)dot(x+2*s,y+2*s)
          if(n>3)dot(x-2*s,y+2*s)
          if(n===6)dot(x+2*s,y)
        }
        if(n%2)dot(x,y)
      }
    })
    motion('ladebalken','Akku lädt',22,i=>{
      const x=cx-16,charge=Math.min(9,i/1.6,(22-i)*1.5)
      line(x,1,x+29,1);line(x,9,x+29,9)
      line(x-1,2,x-1,8);line(x+30,2,x+30,8)
      for(let a=32;a<=33;a++)line(x+a,4,x+a,6)
      for(let j=0;j<round(charge*2);j++)line(x+2+j+floor(j/2),3,x+2+j+floor(j/2),7)
      // A spark runs along the contacts, then a bolt cuts through the fill.
      if(i<14)spark(x+3+charge*3,cy,2)
      else if(i<18)for(let y=0;y<5;y++)for(let dx=0;dx<3;dx++)
        dot(cx+[1,0,-1,0,-1][y]+dx,y+3,0)
    })
    motion('raster','Retro-Rennbahn',24,(_,t)=>{
      // The vanishing point follows the bends in the road.
      const bend=4*sin(t)
      for(let s=-3;s<=3;s++)if(s)line(center+s+bend,cy,center+s*14,h-1)
      for(let j=0;j<3;j++){
        const y=cy+(h-1-cy)*(((j+3*t/tau)%3)/3)**2
        const gap=(y-cy)*2.1
        line(0,y,center+bend-gap,y);line(center+bend+gap,y,w-1,y)
        if(y>cy+1)dot(center+bend*(h-1-y)/(h-1-cy),y)
      }
      for(let x=-5;x<=5;x++)line(cx+x,cy,cx+x,cy-Math.sqrt(25-x*x)*.89)
      for(let x=0;x<w;x++)if(abs(x-cx)>6)dot(x,cy-1-round(2*abs(sin(x*.35))))
    })
    motion('oszi','Oszilloskop',24,(_,t)=>{
      function y(x){return mid+4*sin(2*t+x*.7)*cos(.15*x-t)}
      for(let x=0;x<w;x++)line(x-1,y(x-1),x,y(x))
      for(let x=0;x<w;x+=5)dot(x,cy)
    })
    motion('kaleido','Kaleidoskop',28,(_,t)=>{
      for(let x=0;x<cx;x++)for(let y=0;y<=cy;y++){
        const q=sin((x+y)*.63+t)+cos(1.14*y-t)+cos(x*.3-2*t)
        if(q>1.3||q< -1.65)for(const a of [x,w-1-x])for(const b of [y,h-1-y])dot(a,b)
      }
    })
    // An asymmetric marker makes exactly one pass per cycle for measuring the real device.
    motion('takt','Taktgeber',32,i=>{
      const x=1+round(i*(w-3)/31)
      for(let j=1;j<w-1;j+=4){dot(j,0);dot(j,h-1)}
      line(x,2,x,h-3)
      if(i<4){for(let j=0;j<5;j++)line(2+j,cy-4+j,2+j,cy+4-j)}
      else spark(x,cy,2)
    },7)

    // Each icon has its own moving parts. Keep the original stencil local
    // to the clip so it can be stamped whole or redrawn in sections.
    function icon(id,name,pattern,paint){
      const rows=pattern.split('/'),width=Math.max(...rows.map(s=>s.length)),height=rows.length
      const x=floor((w-width)/2),y=floor((h-height)/2)
      const stamp=(dx=0,dy=0,customRows=rows)=>sprite(x+dx,y+dy,customRows)
      loop(id,name,7,24,(i,t)=>paint({i,t,rows,x,y,width,height,stamp}),'Motive')
    }
    icon('cat-silhouette','Samtpfote','.##....##......../.###..###......../.########......../.#..##..#......../..######........./...####........../..######......##./.########....#..#/.########....#.../##########..##.../#############....',({i,t,rows,x,y,stamp})=>{
      // A firefly catches the cat's eye while its tail unfurls.
      stamp(0,0,rows.map(r=>r.slice(0,10)))
      const tip=x+16+round(3*sin(t)),top=y+4+round(2*cos(t))
      line(x+9,y+10,x+11,y+10)
      line(x+11,y+10,tip-3,top+1)
      line(tip-3,top+1,tip-2,top)
      line(tip-2,top,tip-1,top)
      dot(tip,top+1)
      if(i===14||i===15)line(x+2,y+3,x+7,y+3)
      const fx=round(x-6+3*cos(t)),fy=round(cy-1+2*sin(2*t))
      spark(fx,fy,i%4===0?2:1)
    })
    icon('dino-track','Dinoabdruck','.......#......./......###....../.#....###....#./.##...###...##./.###..###..###./..###########../...#########.../....#######..../....#######..../....#######..../.....#####.....',({i,rows,x,y})=>{
      // Three staggered impressions in the dirt, toes first.
      for(const side of [-1,0,1]){
        const age=(i+31-8*side)%24
        if(age>18)continue
        const depth=age<4?(age+1)/4:Math.min(1,(19-age)/6)
        const lean=side*(w===44?13:14)
        rows.forEach((row,v)=>{
          if(v>depth*11) return
          for(let u=0;u<row.length;u++)if(row[u]==='#'){
            const k=side ? .76 : 1
            dot(x+7+lean+(u-7)*k+side*(5-v)*.18,y+5+(v-5)*k+side)
          }
        })
      }
    })
    icon('paper-plane','Papierflieger','.................##/.............#####./.........####..###./.....####...##.##../.####....###...##../..#######.....##.../.......##.....##.../.......####..##..../.......##.#####..../.......#....##...../.............#.....',({i,t,x,width,stamp})=>{
      // The paper plane surges forward as the air streaks stream left.
      const dx=round((x-3)*sin(t))
      stamp(dx)
      for(let k=1;k<=x+dx;k++){
        if((k-2*i+48)%6<3)dot(x+dx-k,cy+2+2*sin(.42*k-2*t))
      }
      for(const [lane,offset,len] of [[2,6,3],[5,18,5],[8,12,2]]){
        for(let k=0;k<len;k++){
          const px=(offset+48-i*2+k)%24
          for(let col=px;col<w;col+=24)if(col<x+dx-1||col>x+dx+width)dot(col,lane)
        }
      }
    })
    icon('wrench','Ringmaulschlüssel','...........###.../..........###..../.........####..##/.........########/.......#####.###./..#########....../.########......../##..####........./##..##.........../.####............/..##.............',({t,rows,x,y})=>{
      // A ratchet turns the screw slots on the forward stroke only.
      const angle=.47*(1-cos(t)),c=cos(angle),s=sin(angle)
      for(let u=-10;u<=10;u++)for(let v=-5;v<=5;v++){
        if(rows[round(5+v*c-u*s)]?.[round(8+u*c+v*s)]==='#')dot(x+8+u,y+5+v)
      }
      const turn=PI*(1-cos(Math.min(t,PI)))/2
      for(const px of [5,w-6]){
        sprite(px-3,cy-3,['..###..','.#...#.','#.....#','#.....#','#.....#','.#...#.','..###..'])
        const u=round(1.6*cos(turn)),v=round(1.6*sin(turn))
        line(px-u,cy-v,px+u,cy+v)
      }
    })
    icon('crown','Krone','.......#......./......###....../.#.....#.....#./.##...###...##./.###.#####.###./..###########../..##..###..##../..###########../.............../..###########..',({i,t,x,y,stamp})=>{
      const lift=round(.5+.5*sin(t))
      stamp(0,lift)
      // The feathers spread as the crown takes off.
      for(const side of [-1,1]){
        const root=x+7+side*9
        for(let k=0;k<3;k++){
          const tip=root+side*(10-k*2)
          line(root,5+k,tip,3+k*2+round((3-k*.7)*sin(t-k*.45)))
        }
        spark(x+7+side*10,1,1+(side*cos(t)>.5))
      }
      for(const col of [4,9])dot(x+col+(i%12<6?0:1),y+lift+6,cos(2*t)>.25?1:0)
    })
    icon('gem','Diamant','...#########.../..#..#...#..#../.#..#.....#..#./###############/.#..#.....#..#./..#..#...#..#../...#.#...#.#.../....#.#.#.#..../.....##.##...../......###....../.......#.......',({t,rows,x,y,height})=>{
      // Shift the internal facet lines against the outer silhouette.
      const scale=.87+.13*cos(2*t),glint=round(7-7*cos(t))
      for(let v=0;v<height;v++){
        const left=rows[v].indexOf('#'),right=rows[v].lastIndexOf('#')
        for(let u=left;u<=right;u++){
          const edge=u===left||u===right||v===0||v===3
          if(rows[v][u]==='#'||u===glint-floor(v/3)){
            const drift=edge?0:sin(t)*Math.min(2,(right-left)*.18)
            dot(x+7+(u-7)*scale+drift,y+v)
          }
        }
      }
      for(const side of [-1,1])spark(x+7+side*13,cy+round(side*2*sin(t)),round(1.5+1.5*side*cos(t)))
    })
    icon('coffee','Kaffee','...#..#..#.../..#..#..#..../...#..#..#.../............./###########../##########.#./##########.#./.##########../..######...../............./############.',({i,t,rows,x,y})=>{
      sprite(x,y+4,rows.slice(4))
      for(let j=0;j<3;j++){
        for(let k=0;k<4;k++){
          const drift=sin(t*2+j*2+k*1.35)
          if(k!==0||drift>-.4)dot(x+2+j*3+round(drift),y+k)
        }
      }
      // Two little hearts rise with the steam, one half a cycle behind.
      for(const s of [-1,1]){
        const age=(i+(s<0?0:12))%24
        const X=cx+s*(14+round(1.7*sin(age*tau/24))),Y=h-1-floor(age/2)
        if(age<5)spark(X,Y,age<3?1:2)
        else if(age<19)sprite(X-2,Y-2,['.#.#.','#####','#####','.###.','..#..'])
        else spark(X,Y,age<21?2:1)
      }
    })
    icon('pad','Gamepad','..#####...#####../.###############./####.############/####.#######..###/##.....##..######/####.############/####.#######.####/######.....######/#####.......#####/.###.........###.',({i,t,x,y,stamp})=>{
      const dx=round(sin(t)*2),dy=round((1-cos(2*t))*.5)
      stamp(dx,dy)
      // Press the direction pad and action buttons in time with the arrows.
      const dir=sin(t)>=0?1:-1
      dot(x+4+dir*2+dx,y+4+dy)
      if(i%6<3)dot(x+12+dx,y+3+dy)
      else dot(x+11+dx,y+5+dy)
      for(let j=0;j<3;j++){
        const a=(i+4*j)%12
        if(a>=9)continue
        const X=cx+dir*(10+a),Y=cy
        line(X,Y,X-3*dir,Y-3);line(X,Y,X-3*dir,Y+3)
      }
      const X=cx-16*dir
      sprite(X-3,cy-2,['..###..','..###..','#######','..###..','..###..'])
      if(i%6<3){dot(X,cy);dot(X,cy-1,0);dot(X,cy+1,0)}
    })
    icon('bolt','Blitz','......####.../.....####..../....####...../...####....../..##########./.##########../......####.../.....####..../....####...../...###......./..##.........',({t,x,stamp})=>{
      // A moving discharge arcs from the central bolt to the contacts.
      stamp(round(sin(t)))
      for(const side of [-1,1]){
        let last=x+6+round(sin(t))+side*4,v=cy
        for(let k=1;k<=5;k++){
          const next=cx+side*(5+3*k)
          const z=cy+side*round(2.25*sin(t*2-k*1.35)+(k%2?1:-1))
          line(last,v,next,z)
          if(k===3)line(next,z,next+side*3,z+(z>cy?2:-2))
          last=next;v=z
        }
        spark(last,v,2)
      }
    })
    icon('skull','Totenkopf','....#######..../..###########../.#############./.#############./.##...###...##./.##...###...##./.######.######./..####...####../....#######..../....#.#.#.#..../....#.#.#.#....',({i,t,rows,x,y,stamp})=>{
      // The jaw chatters between two crossed pairs of bones.
      const drop=round(1-cos(3*t))
      stamp(0,0,rows.slice(0,9-drop))
      stamp(0,9,rows.slice(9))
      for(const s of [-1,1]){
        dot(x+7+s*4+round(sin(t)),y+4+(i>=12?1:0))
        const bx=x+7+s*15,tilt=2+round(sin(2*t))
        for(const d of [-1,1]){
          line(bx-3,cy-d*tilt,bx+3,cy+d*tilt)
          for(const r of [-1,1]){
            dot(bx+r*4,cy+r*d*tilt)
            dot(bx+r*3,cy+r*d*(tilt+1))
          }
        }
      }
    })
    icon('paw','Pfote','.....##.##...../....###.###..../.##.###.###.##./###..##.##..###/###.........###/.##...###...##./.....#####...../...#########.../..###########../..#####.#####../...###...###...',({t,rows,x,y})=>{
      // The toes spread in sequence as the paw pads down.
      for(let v=0;v<rows.length;v++)for(let u=0;u<rows[v].length;u++){
        if(rows[v][u]!=='#')continue
        const outer=u<3||u>11
        const toe=v<4||(outer&&v<6)
        const s=u<7?-1:1,beat=t+s*.6
        const spread=round((outer?1.5:.5)*(1-cos(beat)))
        const dx=toe?s*spread:0
        const dy=outer&&toe?round(sin(beat)):0
        dot(x+u+dx,y+v+dy)
      }
      for(const s of [-1,1]){
        const step=(1+s*sin(t))/2
        sprite(x+4+s*(15+2*step),y+4+s*2-2*step,['..#.#..','#.....#','..###..','.#####.','.##.##.'])
      }
    })
    icon('phones','Kopfhörer','.....#####...../...##.....##.../..#.........#../.#...........#./.#...........#./##.#.......#.##/####.......####/####.......####/####.......####/.###.......###./...#.......#...',({t,stamp})=>{
      stamp()
      // The middle note bounces while each side of the equalizer dances.
      const y=cy-2+round(sin(t*3))
      sprite(cx-2,y,['..##','..#.', '..#.','###.','##..'])
      for(const s of [-1,1])for(let j=0;j<5;j++){
        const X=cx+s*(10+j*2.5),level=1+round(2.2*(1+sin(t*3+j*.97+s*.55))*(1+.38*cos(t*2+j)))
        line(X,h-2,X,h-2-level)
        dot(X,h-4-level)
      }
    })
    icon('bot','Roboter','.......#......./.......#......./..###########../..#.........#../###..##.##..###/###..##.##..###/###.........###/..#..#####..#../..#.........#../..###########..',({i,t,x,y,rows})=>{
      const look=round(1.6*sin(t))
      sprite(x,y+2,rows.slice(2,4))
      sprite(x,y+4,['###.........###','###.........###','###.........###','..#.........#..','..#.........#..','..###########..'])
      line(x+7,y+2,x+7+look,y)
      for(const s of [-1,1]){
        const X=x+7+look+2*s
        dot(X,y+5)
        if(i!==5&&i!==17){dot(X,y+4);dot(X+s,y+4);dot(X+s,y+5)}
        // Telemetry pulses leave the ears and curve outwards.
        for(const j of [0,6]){
          const a=(i+j)%12
          if(a>9)continue
          const ear=x+7+s*(9+a),r=2+floor(a/3)
          line(ear,cy-1,ear,cy+1)
          for(const sign of [-1,1])line(ear,cy+sign,ear-s*(r-1),cy+sign*r)
        }
      }
      for(let j=-2;j<=2;j++){
        dot(x+7+j,y+7)
        if(i%6<3&&abs(j)<2)dot(x+7+j,y+8)
      }
    })
    icon('pizza','Pizza','...#########.../.#############./##...........##/.#..##....##.#./..#.##..#...#../...#...###.#.../....#...#.#..../.....###.#...../......#.#....../.......#.......',({t,rows,x,y})=>{
      // A slice stretches away from the crust, then the cheese snaps back.
      const lift=round(1-cos(t)),dx=round(2*sin(t))
      sprite(x+dx,y,rows.slice(0,2))
      for(const [a,b] of [[0,0],[4,2],[9,11],[13,13]]){
        line(x+dx+a,y+1,x+b-dx,y+2+lift)
      }
      sprite(x-dx,y+2+lift,rows.slice(2+Math.max(0,lift-1)))
      for(const s of [-1,1]){
        const X=cx+s*16+round(sin(2*t)),Y=cy+round(2.8*sin(t+s))
        sprite(X-2,Y-2,['.###.','#...#','#...#','#...#','.###.'])
        dot(X+round(cos(t*2)),Y+round(sin(t*2)))
      }
    })
    icon('lens','Kamera','.....#####...../....#######..../###############/###########..##/#####.....#####/####..###..####/####.#####.####/####..###..####/#####.....#####/###############',({i,t,x,y,stamp})=>{
      const open=round(1.5*(1+cos(t)))
      stamp()
      // Keep the lens rim legible even while the shutter is closed.
      for(let v=-2;v<=2;v++)for(let u=-3;u<=3;u++){
        const r=u*u+v*v
        if(r<=10)dot(x+7+u,y+6+v,r<=4&&r>=open?1:0)
      }
      dot(x+7+round(cos(t)*2),y+6+round(sin(t)*2),0)
      if(i>=10&&i<16)spark(x+14,y+1,[1,2,3,3,2,1][i-10])
      for(const s of [-1,1])for(const v of [-1,1]){
        const X=cx+s*(12+open*2),Y=cy+v*(3+round(open/2))
        line(X,Y,X-3*s,Y);line(X,Y,X,Y-2*v)
      }
    })
    icon('cactus','Kaktus','......###....../.....#####...../.....#####..##./.##..#####..##./.##..#####..##./.##..#########./.#########...../..########...../.....#####...../.....#####...../..###########..',({i,t,rows,x,y})=>{
      // Wind bends the cactus above its roots. A tumbleweed rolls past.
      rows.forEach((row,v)=>{
        const dx=round((10-v)*.27*sin(t))
        sprite(x+dx,y+v,[row])
      })
      const ball=round((w+6)*i/24)-3,base=h-3-round(abs(sin(3*t))*2)
      if(abs(ball-cx)>7){
        sprite(ball-2,base-2,['.###.','#...#','#...#','#...#','.###.'])
        line(ball,base,ball+2*cos(3*t),base+2*sin(3*t))
      }
    })
    icon('peace','Peace','.....#####...../...##..#..##.../..#....#....#../.#.....#.....#./.#.....#.....#./.#....###....#./.#...#.#.#...#./.#..#..#..#..#./..##...#...##../...##..#..##.../.....#####.....',({t,rows,x,y,width,height})=>{
      // A pair of doves circles the swaying medallion.
      const squeeze=.84+.16*cos(2*t)
      for(let v=0;v<height;v++)for(let u=0;u<width;u++){
        if(rows[v][u]==='#')dot(x+7+(u-7)*squeeze+2*sin(t),y+v)
      }
      for(const side of [-1,1]){
        const px=cx+side*15+round(2*sin(t)),py=cy+round(2*cos(t))
        const wing=round(2.5*sin(2*t))
        line(px-2,py,px+2,py)
        dot(px-side,py-1)
        for(const d of [-1,1])line(px,py,px+d*3,py-1+wing)
      }
    })
    icon('anchor','Anker','......###....../......#.#....../......###....../.......#......./...#########.../.......#......./#......#......#/###....#....###/.##....#....##./...##..#..##.../.....#####.....',({i,t,rows,x,y,height})=>{
      // The anchor swings from its eye while waves pass underneath.
      const angle=.24*sin(t),c=cos(angle),s=sin(angle)
      for(let u=-10;u<=10;u++)for(let v=-1;v<height;v++){
        if(rows[round(1+v*c-u*s)]?.[round(7+u*c+v*s)]==='#')dot(x+7+u,y+1+v)
      }
      for(let col=0;col<w;col++){
        if(abs(col-cx)<11)continue
        dot(col,h-3+round(sin(col*PI/6-t)))
      }
      for(const side of [-1,1]){
        const rise=(i+(side>0?6:0))%12,px=cx+side*15+round(1.5*cos(2*t))
        if(rise<9)dot(px,8-rise)
        if(rise>=4&&rise<11)dot(px+side*3,11-rise)
      }
    })
    icon('cat','Katzenblick','.#...........#./.##.........##./.#.#.......#.#./.#..#######..#./.#...........#./#..##.....##..#/#..##.....##..#/#......#......#/.#...#.#.#...#./..#...#.#...#../...#########...',({i,t,x,y,rows,stamp})=>{
      stamp(0,0,rows)
      for(const s of [-1,1]){
        const eye=x+7+(s<0?-4:3),cheek=x+7+s*7
        for(let u=0;u<2;u++)for(let v=0;v<2;v++)dot(eye+u,y+5+v,0)
        if(i===9||i===10||s===1&&i===20)line(eye-1,y+6,eye+2,y+6)
        else for(let v=5;v<7;v++){
          const look=eye+round(sin(t))
          line(look,y+v,look+1,y+v)
        }
        for(const a of [-1,1]){
          const twitch=round(sin(2*t+s))
          line(cheek+s*2,y+6+a,cheek+s*7,y+6+3*a+twitch)
        }
      }
    })
    icon('cable','Stecker','....##...##..../....##...##..../....##...##..../..###########../..###########../...#########.../....#######..../......###....../.......#......./.......#####...',({i,t,rows})=>{
      // Turn the plug sideways so the full connection fits on 11 rows.
      const gap=round(4.5*Math.max(0,cos(t)+.3))
      const tip=cx+2-gap
      for(let v=0;v<=7;v++)for(let u=0;u<rows[v].length;u++)
        if(rows[v][u]==='#')dot(tip-v,cy+u-7)
      for(let X=0;X<tip-6;X++)dot(X,cy+round(1.45*sin(t*2+X*.42)))
      const X=cx+2
      for(let j=3;j<=5;j++)line(X+j,cy-4,X+j,cy+4)
      for(const off of [-3,0,3])line(X,cy+off,X+3,cy+off)
      if(!gap){
        const dx=X+8
        sprite(dx,cy-4,['...###','..###.','.###..','######','..###.','.###..','.##...','##....','#.....'])
        spark(dx+7,cy+round(3*sin(2*t)),i%4<2?2:1)
      }else{
        line(X+8,cy,X+13,cy)
        line(X+8,cy,X+10,cy-2);line(X+8,cy,X+10,cy+2)
      }
    })
    icon('wifi','WLAN','....#######..../..###########../.##.........##./#...#######...#/...#########.../..##.......##../.....#####...../....##...##..../.......#......./......###....../.......#.......',({i,t,x,y,rows})=>{
      // Build the three signal arcs from the access point outwards.
      const active=Math.min(3,floor((i+1)/5),floor((24-i)/2))
      for(let j=0;j<rows.length;j++){
        const radius=j<3?3:j<6?2:j<8?1:0
        if(radius<=active)sprite(x,y+j,[rows[j]])
      }
      for(const s of [-1,1]){
        const phone=cx+s*17
        sprite(phone-3,cy-4,['.#####.','#.....#','#.....#','#.....#','#.....#','#.....#','#.....#','#..#..#','.#####.'])
        const charge=floor((i+(s<0?0:6))%24/6)
        for(let j=0;j<charge;j++)line(phone-1+j,cy+1,phone-1+j,cy+1-j)
        const step=i%8
        dot(cx+s*(7+step),cy+round(2*sin(t*3)))
      }
    })
    icon('flower','Blüte im Kreis','.....##.##...../....###.###..../..#..##.##..#../.###...#...###./.##..##.##..##./....#.....#..../.##..##.##..##./.###...#...###./..#..##.##..#../....###.###..../.....##.##.....',({t,x,y,rows})=>{
      // The petals sway around the flower as two bees circle it.
      rows.forEach((row,v)=>{
        for(let u=0;u<row.length;u++)if(row[u]==='#'){
          const dx=u-7,dy=v-5
          const sway=round(1.4*sin(t))
          const alongX=abs(dx)<=3&&abs(dy)>=3
          const alongY=abs(dx)>=4
          dot(x+u+(alongX?Math.sign(dy)*sway:0),y+v-(alongY?Math.sign(dx)*sway:0))
        }
      })
      for(const s of [-1,1]){
        const px=cx+s*(14+3*cos(t)),py=cy+3*sin(2*t+s)
        sprite(px-2,py-1,cos(4*t)>0?['.#.#.','#####','..#..']:['..#..','.###.','.#.#.'])
      }
    })
    icon('castle','Burg','#.#.#.....#.#.#/#####.....#####/#####..#..#####/.###...##..###./.#.#...#...#.#./.#############./.#############./.#####...#####./.#####...#####./.#####...#####./###############',({i,t,x,y,width,stamp})=>{
      stamp()
      // The gate rises at dusk, the standard flutters and the moon sets.
      for(let v=7;v<=9;v++)for(let u=5;u<=9;u++){
        dot(x+u,y+v,v<7+round(1.5*(1-cos(t)))?1:0)
      }
      dot(x+8,y+3,0)
      const flag=round(sin(2*t))
      line(x+7,y+2,x+7,y)
      line(x+8,y+1,x+9,y+1+flag)
      const moonX=round((w+5)*i/24)-2
      if(moonX<x-2||moonX>x+width+1)sprite(moonX-1,0,['.##','#..','#..','.##'])
      for(const side of [-1,1]){
        const foot=x+7+side*13
        line(foot,7,foot,10)
        line(foot-1,7,foot+1,7)
        line(foot,6,foot+round(sin(t*3+side)),5-round(cos(2*t+side)))
        line(x+7+side*8,10,x+7+side*18,10)
      }
    })
    icon('eye','Das Auge','.....#####...../...##.....##.../..#...###...#../.#...#####...#./#...##.####...#/.#...#####...#./..#...###...#../...##.....##.../.....#####.....',({i,t,rows,x,y})=>{
      const open=i>=10&&i<=14?abs(i-12)/2:1
      const follow=round(2*sin(t))
      for(let v=0;v<rows.length;v++)for(let u=0;u<rows[v].length;u++){
        if(rows[v][u]!=='#')continue
        const iris=u>=4&&u<=10&&v>=2&&v<=6
        dot(x+u+(iris?follow:0),y+4+(v-4)*open)
      }
      for(const s of [-1,1]){
        const ray=3+round(2*s*sin(t)+cos(2*t))
        for(let a=-1;a<=1;a++){
          line(x+7+10*s,cy+2*a,x+7+s*(11+ray),cy+4*a)
        }
      }
    })
  }
})()
