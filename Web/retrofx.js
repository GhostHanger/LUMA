// Machines from the analogue era. Sample the source, never the previous output,
// so playback, applying a second layer and baking a remix stay in sync.
(() => {
  const {round,floor,abs,max,min,sin,cos,PI}=Math
  function frame(src,w,h,id,t){
    t-=floor(t)
    const f=new Uint8Array(w*h),a=t*2*PI,cx=(w-1)/2,cy=(h-1)/2
    const get=(x,y)=>(x<0||y<0||x>=w||y>=h)?0:+src[y*w+x]
    function put(x,y,v=1){
      x=round(x);y=round(y)
      if(x>=0&&y>=0&&x<w&&y<h)f[y*w+x]=v
    }
    function stamp(x,y,rows){
      rows.forEach((row,j)=>{
        for(let i=0;i<row.length;i++)if(row[i]!==' ')put(x+i,y+j,+(row[i]==='#'))
      })
    }
    const tick=floor(t*24)
    switch(id){
      case 'retro-flap':{
        // Each flap rotates independently. The top half swings down first.
        for(let x=0;x<w;x++){
          const phase=(tick+24-floor(x/6)*2)%24
          const fold=phase<7?cos(phase*PI/6):1
          for(let y=0;y<h;y++){
            const row=round(y<cy?cy-(cy-y)*max(0,fold):cy+(y-cy)*max(0,-fold))
            if(get(x,y))put(x,phase<7?row:y)
          }
          if(phase<7&&x%6!==5)put(x,cy-cy*fold)
        }
        break
      }
      case 'retro-tube':{
        // A rolling loss of vertical hold on a curved phosphor screen.
        const scan=round((h+4)*t)-2
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const u=(x-cx)/cx,v=(y-cy)/cy
          const offset=abs(y-scan)<2?round(1.7*cos(2*a+y)):0
          if(get(x,y))put(x+offset-u*v*v*2,y+sin(a)*u*u*1.6)
          if(y===scan&&x%4===tick%4)put(x,y)
        }
        break
      }
      case 'retro-tape':{
        f.set(src)
        // Retract both spools for a clean reading of wide lettering.
        const margin=round(8*max(0,cos(a)))
        for(const x of [3-margin,w-4+margin]){
          stamp(x-3,cy-3,[' ..#.. ','.#####.','.#...#.','##...##','.#...#.','.#####.',' ..... '])
          for(let j=0;j<3;j++){
            const r=2*a+j*2*PI/3
            put(x+cos(r),cy+sin(r))
          }
        }
        for(let x=max(0,3-margin);x<w-3+margin;x++)put(x,h-1,+(x%5!==tick%5))
        break
      }
      case 'retro-print':{
        const sweep=min(3,t*4),pass=floor(sweep)
        const head=round((pass%2?1-sweep%1:sweep%1)*(w-1))
        const top=floor(pass*h/3),bottom=floor((pass+1)*h/3)
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          if(y<top||y<bottom&&(pass%2?x>=head:x<=head))put(x,y,get(x,y))
        }
        if(pass<3)stamp(head-1,top,['###','#.#','###'])
        else for(let j=0;j<4;j++)put((tick*4+10*j)%w,h-1)
        break
      }
      case 'retro-blocks':{
        // Mix pixel blocks with untouched columns to keep part of a name crisp.
        for(let x=0;x<w;x++){
          const size=1+round(3*max(0,cos(a-x*2*PI/w))**2)
          for(let y=0;y<h;y++){
            const u=floor(x/size)*size,v=floor(y/size)*size
            let lit=0
            for(let j=v;j<v+size;j++)for(let k=u;k<u+size;k++)lit+=get(k,j)
            // Coarsen dense areas without erasing fine lines between blocks.
            put(x,y,lit>=size*size*.24?1:get(x,y))
          }
        }
        break
      }
      case 'retro-vinyl':{
        f.set(src)
        const x=round(4+(w-9)*(.5-.5*cos(a)))
        for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++){
          const r=j*j+k*k
          if(r<21)put(x+k,cy+j,+(r>=10&&r<=17||r<=2&&r>0))
        }
        for(const s of [-1,1])put(x+2*s*cos(a*3),cy+2*s*sin(a*3))
        break
      }
      case 'retro-card':{
        // A perforated feed tape passes through a three-column reader.
        f.set(src)
        const u=round((w+5)*t)-3
        for(let x=0;x<w;x++)for(const y of [0,h-1])put(x,y,+((x+tick)%3!==0))
        for(let y=1;y<h-1;y++){
          put(u-1,y,0);put(u+1,y,0)
          put(u,y,1-get(u,y))
          if(y%2===0)put(u+2,y)
        }
        break
      }
      case 'retro-slide':{
        // Hand the slide to its neighbour with a short mechanical lift.
        const p=max(0,min(1,(t-.18)*1.6)),dx=round((w+5)*(.5-.5*cos(p*PI)))
        const lift=round(1.4*sin(2*PI*p))
        for(const start of [-dx,w+5-dx]){
          for(let y=0;y<h;y++)for(let x=0;x<w;x++)
            if(get(x,y))put(x+start,y-lift)
          for(let y=0;y<h;y++){
            put(start+w+1,y);put(start+w+3,y)
          }
        }
        for(let x=0;x<5;x++)put(w-6+x,h-1,+(tick%5===x))
        break
      }
    }
    return f
  }
  globalThis.RetroFX={frame,effects:[
    ['retro-flap','Klapptafel','flap'],['retro-tube','Bildröhre','tube'],
    ['retro-tape','Kassette','cassette'],['retro-print','Nadeldrucker','printer'],
    ['retro-blocks','Verpixeln','squares'],['retro-vinyl','Schallplatte','vinyl'],
    ['retro-card','Lochstreifen','punch'],['retro-slide','Diawechsel','slide']
  ]}
})()
