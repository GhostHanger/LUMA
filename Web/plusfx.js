// Luma · 80 Effekte aus der Erweiterung für Luma Web (GNU GPLv3).
// Each pack uses the same synchronous frame renderer. Only the output is drawn on.
(() => {
  'use strict'
  const {min,max,round,floor,ceil,sin,cos,abs,PI,sqrt,hypot,atan2}=Math
  const mod=(x,k)=>x-floor(x/k)*k
  const unit=x=>min(1,max(0,x))
  const ease=x=>{const f=unit(x);return f*f*(3-2*f)}
  const hash=k=>{const x=sin(k*127.1+3.7)*43758.55;return x-floor(x)}
  const sides=[-1,1]
  const packs=[],rules={},effectTips={}
  let src,px,w,h,c,b,q,t,i

  function effects(name,rows){
    const labels=rows.map(([id,label,icon,tip,render])=>{
      rules[id]=render
      effectTips[id]=tip
      return [id,label,icon]
    })
    packs.push([name,{effects:labels,frame}])
  }

  function frame(source,width,height,id,phase){
    src=source
    w=width; h=height; c=w/2; b=h-1
    // Do not add a turn to a positive phase. Rounding then skips integer frames.
    q=phase-floor(phase); t=2*PI*q; i=q*24
    px=new Uint8Array(w*h)
    rules[id]()
    return px
  }

  const trip=(span,p=0,k=1)=>mod(k*i/24+p,1)*span
  const show=(from=.4,to=.18)=>ease(min(q/from,(1-q)/to))
  function dot(x,y,v=1){
    x=round(x); y=round(y)
    if(x>=0&&x<w&&y>=0&&y<h)px[y*w+x]=v
  }
  function line(x,y,u,v){
    const k=max(1,ceil(max(abs(u-x),abs(v-y))))
    for(let j=0;j<=k;j++)dot(x+(u-x)*j/k,y+(v-y)*j/k)
  }
  function ell(x,y,rx,ry){
    const k=ceil(8*max(rx,ry,1))
    for(let j=0;j<k;j++)dot(x+rx*cos(2*PI*j/k),y+ry*sin(2*PI*j/k))
  }
  function disc(x,y,r){
    for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)
      if((u/(r+.3))**2+(v/(r+.3))**2<=1)dot(x+u,y+v)
  }
  function box(x,y,a,e){
    for(let v=0;v<e;v++)for(let u=0;u<a;u++)
      dot(x+u,y+v,!u||!v||u===a-1||v===e-1?1:0)
  }
  function star(x,y,r){
    if(r<=0)return
    dot(x,y)
    for(let j=1;j<r;j++)for(const s of sides){dot(x+j*s,y);dot(x,y+j*s)}
  }
  function rain(count){
    for(let j=0;j<count;j++){
      const y=mod(hash(j+9)*(h+3)+trip(h+3,0,3),h+3)-2,x=hash(j+4)*(w+4)-y*.4
      dot(x,y);dot(x-.4,y+1)
    }
  }

  // Cache only the small, fixed stamps used by the effects.
  const stamps=new Map()
  function put(pattern,x,y,halo=true){
    if(!stamps.has(pattern)){
      const rows=pattern.split('/'),points=[]
      rows.forEach((s,v)=>{
        for(let u=0;u<s.length;u++)if(s[u]==='#')points.push([u,v])
      })
      stamps.set(pattern,{width:max(...rows.map(s=>s.length)),height:rows.length,points})
    }
    const {width,height,points}=stamps.get(pattern)
    const left=round(x-width/2),top=round(y)-height+1
    if(halo)for(const [u,v] of points)
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)dot(left+u+dx,top+v+dy,0)
    for(const [u,v] of points)dot(left+u,top+v)
  }

  const on=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&+src[y*w+x]===1
  function each(visit){
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(on(x,y))visit(x,y,y*w+x)
  }
  const lay=()=>each((x,y)=>dot(x,y))
  function shift(transform){
    each((x,y,k)=>{
      const point=transform(x,y,k)
      if(point)dot(point[0],point[1])
    })
  }
  function extent(){
    let a=w,e=0
    each(x=>{a=min(a,x);e=max(e,x)})
    return a>e?[4,w-5]:[a,e]
  }
  // Label contiguous strips of ink so spacing, fonts and wide symbols work alike.
  function letterGroups(){
    const group=new Uint8Array(w)
    each(x=>{group[x]=1})
    let count=0
    for(let x=0;x<w;x++)if(group[x]){
      if(!group[x-1])count++
      group[x]=count
    }
    return {group,count}
  }
  const over=paint=>{lay();paint()}
  function behind(paint){
    paint()
    // Leave a one-pixel gap around the foreground to keep letters legible.
    each((x,y)=>{
      for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)dot(x+u,y+v,0)
    })
    lay()
  }

  effects('Wetter',[
    ['wx-flurry','Schneegestöber','snow',
      'Dichte Flocken treiben hinter dem Motiv schräg nach unten.',
      ()=>behind(()=>{
        for(let j=0;j<26;j++)dot(mod(hash(j)*w+trip(w,0,1)+sin(t+j),w),mod(hash(j+40)*h+trip(h,0,1+j%2),h))
      })],
    ['wx-fog','Nebelbank','wind',
      'Nebelstreifen ziehen quer durch das Motiv und verdecken kurz einzelne Zeilen.',
      ()=>{
        lay()
        for(let y=1;y<h;y+=3){
          const x=mod(hash(y)*w+trip(w+18),w+18)-18
          for(let u=0;u<17;u++){
            dot(x+u,y,(u+y)%3===0?1:0)
            dot(x+u,y+1,0)
          }
        }
      }],
    ['wx-thunder','Gewitter','flash',
      'Zwischen den Regentropfen zuckt ein Blitz am Rand des Motivs.',
      ()=>{
        const strike=q>.28&&q<.46
        behind(()=>{
          rain(10)
          if(!strike)return
          // Keep the flash local so the whole badge never strobes.
          const x=6
          line(x+2,0,x-2,5);line(x-2,5,x+2,5);line(x+2,5,x-1,b)
          if(q<.38){line(x+1,0,x-3,5);line(x+1,5,x-2,b)}
          if(q>.32)line(x,3,x+4,6)
        })
      }],
    ['wx-hail','Hagel','bubbles',
      'Hagelkörner prallen vom Motiv ab und springen zur Seite.',
      ()=>over(()=>{
        for(let j=0;j<7;j++){
          const z=mod(q*2+j/7,1),x=(j+.5)*w/7,s=j%2?1:-1
          z<.5?star(x,z*2*4,1):star(x+s*(z-.5)*9,4-9*(z-.5)*(1.1-z)*2,1)
        }
      })],
    ['wx-rainbow','Regenbogen','diagonal',
      'Drei Bögen spannen sich hinter dem Motiv von links nach rechts auf.',
      ()=>behind(()=>{
        const z=show(.5,.2)
        for(const r of [1,.86,.72])for(let a=0;a<=60;a++)if(a/60<z)dot(c-c*r*cos(PI*a/60),b+1-h*r*sin(PI*a/60))
      })],
    ['wx-gust','Sturmböe','wind',
      'Eine Böe drückt die oberen Zeilen des Motivs zur Seite.',
      ()=>{
        const z=max(0,sin(t))**2
        shift((x,y)=>[x+z*(b-y)*.8,y])
        if(z>.1)for(let j=0;j<4;j++){
          const x=trip(w+8,j/4,2)-6
          line(x,j*3,x+4,j*3)
        }
      }],
    ['wx-icicle','Eiszapfen','snow',
      'Vom oberen Rand wachsen Eiszapfen und tropfen auf das Motiv.',
      ()=>over(()=>{
        const z=show(.6,.15)
        for(let x=0;x<w;x+=1){
          const e=[0,3,1,0,2,0,4,1][x%8]*z
          line(x,0,x,e)
        }
        for(let j=0;j<4;j++){
          const y=mod(q*2+j/4,1)
          dot(6+j*12-j%2*3,3+y*h)
        }
      })],
    ['wx-sunrise','Sonnenaufgang','sun',
      'Hinter dem Motiv steigt eine Sonne mit kreisenden Strahlen auf.',
      ()=>behind(()=>{
        const y=b+4-(h-2)*show(.5,.3)
        disc(c,y,5)
        for(let j=0;j<14;j++){
          const a=j*PI/7+t/7
          line(c+7*cos(a),y+7*sin(a),c+(11+j%2*6)*cos(a),y+(11+j%2*6)*sin(a))
        }
      })]
  ])

  effects('Weltall',[
    ['space-warp','Warpflug','stars',
      'Lichtstreifen schießen aus der Mitte am Motiv vorbei.',
      ()=>behind(()=>{
        for(let j=0;j<16;j++){
          const a=j*2.4,z=mod(q*2+hash(j),1),r=z*z*30+3
          line(c+r*cos(a)*1.3,(h-1)/2+r*sin(a)*.6,c+(r+z*6)*cos(a)*1.3,(h-1)/2+(r+z*6)*sin(a)*.6)
        }
      })],
    ['space-orbit','Planetenbahn','orbit',
      'Ein kleiner Planet kreist vor und hinter dem Motiv vorbei.',
      ()=>{
        const x=c+(c-2)*cos(t),y=(h-1)/2+3*sin(t),p=()=>put('.##./####/####/.##.',x,y+2)
        if(sin(t)<0)behind(p);
        else over(p)
      }],
    ['space-beam','UFO-Strahl','target',
      'Ein Ufo schwebt herein und zieht das Motiv in seinem Lichtkegel nach oben.',
      ()=>{
        const z=ease((q-.3)/.4)*(1-ease((q-.9)/.1)),x=c+round(4*sin(t))
        shift((u,y)=>[u+(x-u)*z*.7,y-z*(h-3)])
        if(z>0)for(let y=3;y<h;y++)for(const s of sides)dot(x+s*(1+y*1.1),y)
        put('..###../#######/.#.#.#.',x,2-round(4*(1-show(.25,.12))))
      }],
    ['space-hole','Schwarzes Loch','whirl',
      'Das Motiv wird spiralförmig in die Mitte gezogen und wieder ausgespuckt.',
      ()=>{
        const z=max(0,sin(t/2))**4
        shift((x,y)=>{
          const u=x-c,v=(y-(h-1)/2)*2,r=hypot(u,v)*(1-z*.92),a=atan2(v,u)+z*5
          return [c+r*cos(a),(h-1)/2+r*sin(a)/2]
        })
        if(z>.3)ell(c,(h-1)/2,4,2)
      }],
    ['space-sat','Satellit','radio',
      'Ein Satellit überquert den oberen Rand und funkt nach unten.',
      ()=>over(()=>{
        const x=trip(w+14)-7
        put('##.#.##/#######/##.#.##',x,2)
        for(let j=0;j<3;j++){
          const r=mod(i/3+j*2,6)+2
          for(const s of sides)dot(x+s*r*.7,3+r)
        }
      })],
    ['space-moonrise','Mondaufgang','moon',
      'Ein voller Mond zieht im Bogen hinter dem Motiv vorbei.',
      ()=>behind(()=>{
        disc(trip(w+14)-7,h-(h-3)*sin(PI*q),4)
        for(let j=0;j<6;j++)if([1,1,1,1,0,0,1,0][floor(mod(i/24+j/6,1)*8)])dot(4+hash(j+2)*(w-8),hash(j+8)*4)
      })],
    ['space-launch','Raketenstart','jet',
      'Eine Rakete startet unten und legt das Motiv in ihrer Rauchspur frei.',
      ()=>{
        const y=b-4-ease(q/.5)*(h+5)
        const fade=unit((1-q)/.18)
        shift((x,v)=>v>=y+6&&hash(x+v*50)<fade?[x,v]:null)
        const rocket='..#../.###./.#.#./.###./#####'
        if(q<.55){
          put(rocket,c,y+4)
          if(y>-9)for(let j=0;j<5;j++)dot(c+(hash(j+floor(i))-.5)*5,y+5+j)
        }else if(q>.8)put(rocket,c,b+5*(1-ease((q-.8)/.2)))
      }],
    ['space-stars','Sternbild','stars',
      'Linien verbinden funkelnde Sterne hinter dem Motiv zu einem Sternbild.',
      ()=>behind(()=>{
        const p=[[3,2],[10,b-1],[17,1],[c+2,b],[w-14,2],[w-8,b-2],[w-3,1]],z=show(.6,.15)*6
        for(let j=0;j<6;j++){
          const e=unit(z-j)
          if(e){
            const [x,y]=p[j],[u,v]=p[j+1]
            for(let k=0;k<=8*e;k++)dot(x+(u-x)*k/8,y+(v-y)*k/8)
          }
        }
        p.forEach(([x,y],j)=>z>=j&&star(x,y,1+(floor(i/3)+j)%2))
      })]
  ])

  effects('Grusel',[
    ['spook-web','Spinnennetz','grid',
      'Aus den oberen Ecken wachsen Spinnennetze über das Motiv.',
      ()=>over(()=>{
        const z=show(.5,.2)*13
        for(const s of sides){
          const x=s<0?0:w-1
          for(const a of [0,.4,.85,1.4])line(x,0,x-s*z*cos(a),z*sin(a)*.8)
          for(const r of [4,8,12])if(z>r)for(let a=0;a<1.5;a+=.12)dot(x-s*r*cos(a),r*sin(a)*.8)
        }
      })],
    ['spook-bats','Fledermäuse','birds',
      'Fledermäuse flattern dicht über das Motiv hinweg.',
      ()=>over(()=>{
        for(let j=0;j<4;j++){
          const x=trip(w+10,j*.27)-5,y=2+j%2*3+1.5*sin(2*t+j)
          put((floor(i)+j)%4<2?'#...#/##.##/.#.#.':'.#.#./#####/#...#',x,y+1)
        }
      })],
    ['spook-hand','Geisterhand','press',
      'Eine Knochenhand greift von unten nach dem Motiv und zieht es ein Stück herab.',
      ()=>{
        const z=max(0,sin(t))**2,d=max(0,sin(t-.5))**3
        shift((x,y)=>[x,y+d*3*(abs(x-c)<7?1:0)])
        put('#.#.#../#.#.#.#/#####.#/.#####./..###../..###../..###..',c,b+7-z*7+d*2)
      }],
    ['spook-eyes','Augenpaare','search',
      'Leuchtende Augen öffnen sich rund um das Motiv und blinzeln.',
      ()=>over(()=>{
        for(let j=0;j<5;j++){
          const z=mod(q*2+j*.23,1)
          if(z>.62)continue
          const x=4+j*(w-8)/4,y=j%2?b-1:1
          for(const s of sides){
            z<.08||z>.54?dot(x+s*2,y):(dot(x+s*2,y),dot(x+s*2,y-1),dot(x+s*2+s,y))
          }
        }
      })],
    ['spook-slime','Schleim','water',
      'Zäher Schleim läuft vom oberen Rand über das Motiv und zieht sich zurück.',
      ()=>{
        lay()
        const z=show(.7,.25)
        for(let x=0;x<w;x++){
          const e=z*(2+4.5*hash(floor(x/3))+1.5*sin(x*.9))
          line(x,0,x,e)
          dot(x,e+1,0)
        }
      }],
    ['spook-flicker','Flackerlicht','flash',
      'Das Motiv flackert wie eine defekte Leuchtröhre.',
      ()=>{
        const k=floor(i),f=[1,1,1,.3,1,.15,.6,1,1,1,1,1,.2,1,1,1,.5,.1,.4,1,1,1,1,1][k]
        shift((x,y,j)=>hash(j+k*7)<=f||(x+y)%7===0?[x,y]:null)
      }],
    ['spook-rise','Auferstehung','up',
      'Das Motiv gräbt sich in Stücken aus dem Boden und versinkt wieder.',
      ()=>{
        const z=show(.52,.32)
        shift((x,y)=>[x,y+(h+6*hash(floor(x/5)))*(1-z)])
        // Fade the soil away as the last pieces settle, including the bottom row.
        for(let x=0;x<w;x++)if(hash(x+1)<.76*(1-ease((z-.4)/.6)))dot(x,b)
      }],
    ['spook-spider','Spinnenfaden','rope',
      'Eine Spinne seilt sich vor dem Motiv ab und klettert wieder hoch.',
      ()=>over(()=>{
        const y=(h-1)*(.5-.5*cos(t)),x=w-7
        line(x,0,x,y-3)
        put('#.###.#/.#####./#######/.#.#.#.',x,y+1)
      })]
  ])

  effects('Tierisch',[
    ['pet-cat','Katze schleicht','fav',
      'Eine Katze läuft unten vor dem Motiv vorbei.',
      ()=>over(()=>put(floor(i/3)%2?'......#.#/#.....###/#######.#/.#######./.#.#.#.#.':'......#.#/#.....###/#######.#/.#######./..#.#.#..',trip(w+12)-6,b))],
    ['pet-mouse','Maus knabbert','rubber',
      'Eine Maus frisst sich von links nach rechts durch das Motiv.',
      ()=>{
        const x=q/.78*(w+12)-6,z=unit((q-.66)/.26)
        shift((u,y,k)=>u>x+3||hash(k)<z?[u,y]:null)
        put('...#../.####./######/.#..#.',x,b)
      }],
    ['pet-bird','Vogel landet','birds',
      'Ein Vogel landet auf dem Motiv, wippt und fliegt weiter.',
      ()=>over(()=>{
        const z=ease(min(q/.3,(1-q)/.25)),x=q<.5?c-(1-z)*(c+6):c+(1-z)*(c+6)
        put(z<1&&floor(i)%2?'#...#/.###./..##.':'..##./####./.##..',x,2+round(z===1&&floor(i/2)%2?1:0)-(1-z)*2)
      })],
    ['pet-snail','Schnecke','whirl',
      'Eine Schnecke kriecht am unteren Rand entlang und hinterlässt eine Spur.',
      ()=>over(()=>{
        const x=trip(w+12)-6
        for(let u=0;u<x-4;u++)if(u%3)dot(u,b)
        put('.##...#/#..#.##/#.##.#./.#####.',x,b)
      })],
    ['pet-paws','Pfotenabdrücke','target',
      'Pfotenabdrücke tapsen nacheinander quer durchs Bild.',
      ()=>over(()=>{
        const step=q*12-1
        for(let j=0;j<8;j++){
          const age=step-j
          if(age<0||age>=2.4)continue
          const x=(j+.5)*w/8,y=j%2?b:2
          put(age<1.8?'#.#.#/..#../.###.':'..#../.###.',x,y)
        }
      })],
    ['pet-fish','Fischschwarm','bubbles',
      'Ein Schwarm kleiner Fische teilt sich vor dem Motiv und schwimmt vorbei.',
      ()=>over(()=>{
        const [left,right]=extent()
        for(let j=0;j<2;j++)for(const side of sides){
          const x=trip(w+24)-6-j*9+side
          const split=ease(min(x/max(7,left),(w-x)/max(7,w-1-right)))
          const y=b/2+side*(1.5+(b/2-2.5)*split)
          put('#.###./.###.#/#.###.',x,y+1,false)
        }
      })],
    ['pet-ants','Ameisen','track',
      'Ameisen tragen das Motiv Pixel für Pixel davon und bringen es zurück.',
      ()=>{
        const z=show(.45,.45)
        shift((x,y,k)=>hash(k)<=z?[x,y]:floor(i+k)%5===0?[mod(x+(1-z)*30,w),b-1]:null)
        for(let x=0;x<w;x++)if(mod(x-floor(i),6)<3)dot(x,b)
      }],
    ['pet-dog','Hund buddelt','zip',
      'Ein Hund gräbt links los und wirft das Motiv Stück für Stück aus der Erde.',
      ()=>{
        const z=show(.55,.2)
        shift((x,y,k)=>{
          const e=unit(z*1.7-x/w*.7)
          return e>0?[3+(x-3)*e,y*e+b*(1-e)-5*sin(PI*e)]:null
        })
        if(z<1)put(floor(i/2)%2?'#...##/######/.####./.#..#.':'#...##/######/.####./..##..',3,b)
      }]
  ])

  effects('Schrift',[
    ['ink-line','Unterstrich','line',
      'Unter dem Motiv zieht sich ein Strich von links nach rechts auf.',
      ()=>{
        const [a,e]=extent(),z=show(.4,.2)
        const width=max(4,e-a),start=max(0,(a+e-width)/2)
        const edge=min(w-1,start+width*z)
        lay()
        line(start,b,edge,b)
        if(z>.05&&z<1)dot(edge,b-1)
      }],
    ['ink-marker','Textmarker','invert',
      'Ein Textmarker streicht das Motiv an und stellt es dunkel auf hell.',
      ()=>{
        const [a,e]=extent(),z=show(.45,.3)*(e-a+5)
        lay()
        for(let y=1;y<h-1;y++)for(let x=max(0,a-2);x<min(w,a-2+z);x++)px[y*w+x]^=1
      }],
    ['ink-bubble','Sprechblase','text',
      'Rund um das Motiv klappt eine Sprechblase mit Zipfel auf.',
      ()=>{
        const z=show(.25,.15)
        lay()
        const e=c*z
        line(c-e+1,0,c+e-2,0)
        line(c-e+1,b-1,c+e-2,b-1)
        line(c-e,1,c-e,b-2)
        line(c+e-1,1,c+e-1,b-2)
        if(z===1){
          for(let x=0;x<3;x++)dot(6+x,b-1,0)
          dot(5,b)
          dot(6,b)
        }
      }],
    ['ink-bracket','Klammern','type',
      'Geschweifte Klammern schieben sich von außen an das Motiv heran.',
      ()=>{
        const [a,e]=extent(),z=show(.3,.2)
        lay()
        const r='..#/.#./.#./#../.#./.#./..#'
        put(r,max(1,a-3)-(1-z)*9,(h-1)/2+3)
        put('#../.#./.#./..#/.#./.#./#..',min(w-2,e+3)+(1-z)*9,(h-1)/2+3)
      }],
    ['ink-drop','Buchstabenfall','down',
      'Die Buchstaben fallen nacheinander von oben an ihren Platz und federn kurz nach.',
      ()=>{
        const {group,count}=letterGroups()
        let bottom=0
        each((x,y)=>{if(group[x]===1)bottom=max(bottom,y)})
        const opened=min(q/.6,(1-q)/.22,1)
        shift((x,y)=>{
          const delay=(group[x]-1)/max(1,count-1)
          const s=unit(1.7*opened-.7*delay)
          const start=delay?h:max(0,bottom-2)
          const drop=s<.8 ? start*(1-(s/.8)**2) : -sin((s-.8)*5*PI)
          return [x,y-drop]
        })
      }],
    ['ink-dance','Buchstabentanz','bounce',
      'Die Buchstaben wiegen sich abwechselnd nach links und rechts.',
      ()=>{
        const {group}=letterGroups(),swing=sin(t)*abs(sin(t))
        shift((x,y)=>{
          const a=group[x]%2?swing:-swing
          return [x+a*(b/2-y)*.22,y-a*.8]
        })
      }],
    ['ink-shadow','Schattenwurf','echo',
      'Ein gestrichelter Schatten wandert mit dem Licht um das Motiv.',
      ()=>{
        const u=round(2*cos(t)),v=round(1.4*sin(t))
        each((x,y)=>{
          if((x+y)%2||!on(x-1,y)&&!on(x+1,y)&&!on(x,y-1)&&!on(x,y+1))dot(x+u,y+v)
        })
        each((x,y)=>{
          for(const [p,r] of [[1,0],[-1,0],[0,1],[0,-1]])if(!on(x+p,y+r))dot(x+p,y+r,0)
        })
        lay()
      }],
    ['ink-outline','Konturschrift','squares',
      'Das Motiv wechselt zwischen voller Schrift und seinem Umriss.',
      ()=>{
        const z=.5-.5*cos(t)
        each((x,y)=>{
          for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)if(!on(x+u,y+v)&&(hash((y+v)*w+x+u)<z*1.3-.15))dot(x+u,y+v)
        })
        shift((x,y,k)=>hash(k+5)>=z*1.3-.15?[x,y]:null)
      }]
  ])

  effects('Spielhalle',[
    ['arc-snake','Pixelschlange','circuit',
      'Eine Schlange kriecht am Rand entlang und frisst dabei Punkte.',
      ()=>over(()=>{
        const l=2*(w+h-2),at=s=>{
          s=mod(floor(s),l)
          return s<w?[s,0]:s<w+h-1?[w-1,s-w+1]:s<2*w+h-2?[2*w+h-3-s,b]:[0,l-s]
        }
        for(let j=0;j<l;j+=9)if(mod(j/l-q,1)<.92&&mod(j/l-q,1)>.02)dot(...at(j))
        for(let j=0;j<13;j++)dot(...at(q*l-j))
      })],
    ['arc-blocks','Fallende Klötze','squares',
      'Klötze fallen von oben und setzen sich zum Motiv zusammen.',
      ()=>{
        // Let the lowest occupied block enter first, then stack whole 4×4 tiles.
        let first=-1,bottom=-1
        each((x,y)=>{if(y>bottom){bottom=y;first=floor(x/4)}})
        const progress=min(q/.6,(1-q)/.24,1)
        shift((x,y)=>{
          const row=floor((bottom-y)/4),col=floor(x/4)
          const lead=!row&&col===first
          const wait=lead?0:.1+.24*row+.36*hash(col+row*13)
          const z=unit(1.95*progress-wait)
          const start=lead?max(0,bottom-2):bottom-4*row+1
          return [x,y-start*(1-z*z)]
        })
      }],
    ['arc-invader','Pixelwesen','crt',
      'Pixelwesen marschieren abwechselnd über und unter dem Motiv vorbei.',
      ()=>{
        const top=q<.5,phase=mod(q*2,1),z=ease(min(phase,1-phase)*5)
        let margin=h
        each((x,y)=>{margin=min(margin,top?b-y:y)})
        shift((x,y)=>[x,y+(top?1:-1)*min(2,margin)*z])
        const y=top?-1+3*z:b+3-3*z,d=round(4*(phase-.5))*(top?1:-1)
        const stamp=floor(phase*6)%2?'.###./##.##/#...#':'.###./##.##/.#.#.'
        for(let j=0;j<5;j++)put(stamp,(j+.5)*w/5+d,y,false)
      }],
    ['arc-coins','Münzregen','orbit',
      'Drehende Münzen fallen hinter dem Motiv herab.',
      ()=>behind(()=>{
        for(let j=0;j<6;j++){
          const y=mod(hash(j)*(h+5)+trip(h+5,0,1),h+5)-2,z=floor(i/2+j)%4
          put(z===0?'.##./#..#/#..#/.##.':z===2?'#/#/#/#':'.#./#.#/#.#/.#.',(j+.5)*w/6,y+2,0)
        }
      })],
    ['arc-laser','Laserkanone','laser',
      'Unten fährt eine Kanone hin und her und schießt auf das Motiv.',
      ()=>over(()=>{
        const x=c+(c-4)*sin(t)
        put('..#../#####',x,b)
        for(let j=0;j<3;j++){
          const z=mod(q*4+j/3,1),u=c+(c-4)*sin(2*PI*(floor(q*4+j/3)-j/3)/4)
          line(u,b-2-z*h,u,b-3-z*h)
        }
      })],
    ['arc-boom','Explosion','fireworks',
      'Das Motiv zerspringt in alle Richtungen und setzt sich wieder zusammen.',
      ()=>{
        const z=q<.35?0:q<.6?ease((q-.35)/.25):1-ease((q-.6)/.35)
        shift((x,y,k)=>{
          const a=atan2((y-(h-1)/2)*3,x-c)+hash(k)-.5,r=z*(8+18*hash(k+3))
          return [x+r*cos(a),y+r*sin(a)*.6]
        })
        if(q>.33&&q<.48)ell(c,b/2,(q-.33)*130,(q-.33)*60)
        // Sparks at the sides remain visible when a narrow letter flies off screen.
        if(z>.45)for(const side of sides){
          const x=c+side*z*(c-4)
          star(x,b/2+side*sin(t*2)*2,z>.85?2:1)
          dot(x-side*3,b/2+side*2)
        }
      }],
    ['arc-count','Zählwerk','history',
      'Die Spalten des Motivs rollen wie Zahlenräder an ihren Platz.',
      ()=>shift((x,y)=>{
        const k=floor(x/6),z=1-ease(min(q*2.6-k*.13,(1-q)*6))
        return [x,mod(round(y+z*(h*(2+k%3))),h)]
      })],
    ['arc-warp','Bildschirmrand','swap',
      'Das Motiv verlässt das Bild rechts und kommt gleichzeitig links wieder herein.',
      ()=>shift((x,y)=>[mod(x+round(w*ease((q-.2)/.6)),w),y])]
  ])

  effects('Geometrie',[
    ['geo-check','Schachbrett','squares',
      'Schachfelder legen das Motiv in zwei Schritten frei.',
      ()=>{
        const z=show(.52,.3)
        // Turn off half the checkerboard first. Let the text show through
        // every other square, then reveal it entirely for an easy read.
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const tile=floor(x/4)+floor(y/4)
          const cover=(tile%2===0 ? .7 : .2)+x/w*.22
          if(z>=cover){if(on(x,y))dot(x,y)}
          else if(tile%2===0&&x%4!==3&&y%4!==3)dot(x,y)
        }
      }],
    ['geo-kaleido','Kaleidoskop','iris',
      'Gespiegelte Muster wandern an beiden Rändern um das Motiv.',
      ()=>behind(()=>{
        for(let x=0;x<9;x++)for(let y=0;y<=h/2;y++)if(sin(x*.9+t)+cos(y*1.7-t)+sin((x+y)*.8+2*t)>1.05)for(const s of [x,w-1-x]){
          dot(s,y)
          dot(s,b-y)
        }
      })],
    ['geo-zoom','Zoom','expand',
      'Das Motiv wird groß, kommt kurz näher und schrumpft wieder zusammen.',
      ()=>{
        const zoom=ease(min(q,1-q)/.3)
        const z=.2+.8*zoom+.48*ease(1-abs(q-.5)/.14)
        const cx=c-.5,cy=b/2
        if(z<=1){
          // Project lit pixels when shrinking so thin strokes cannot disappear.
          shift((x,y)=>[cx+(x-cx)*z,cy+(y-cy)*z])
        }else{
          for(let y=0;y<h;y++)for(let x=0;x<w;x++)
            if(on(round((x-cx)/z+cx),round((y-cy)/z+cy)))dot(x,y)
        }
      }],
    ['geo-spin','Drehkreuz','orbit',
      'Das Motiv macht eine ganze Drehung um seine Mitte.',
      ()=>{
        const a=2*PI*ease((q-.15)/.7)
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const u=x-c+.5,v=y-(h-1)/2
          if(on(round(c-.5+u*cos(a)+v*sin(a)),round((h-1)/2-u*sin(a)+v*cos(a))))dot(x,y)
        }
        // Tiny motifs may fall between samples during rotation.
        if(!px.includes(1))shift((x,y)=>[c-.5+(x-c+.5)*cos(a)-(y-b/2)*sin(a),
          b/2+(x-c+.5)*sin(a)+(y-b/2)*cos(a)])
      }],
    ['geo-ring','Wellenring','ripple',
      'Ringe breiten sich aus und kehren das Motiv dort um, wo sie es berühren.',
      ()=>{
        lay()
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const r=hypot(x-c+.5,(y-(h-1)/2)*2),z=mod(r-q*26*2,26)
          if(z<3&&r<q*52+3)px[y*w+x]^=1
        }
      }],
    ['geo-dither','Raster','grid',
      'Das Motiv blendet Punkt für Punkt über ein feines Raster ein.',
      ()=>{
        const m=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
        const rank=(x,y)=>m[(x&3)+4*(y&3)]
        // Begin with two real pixels, even if a glyph misses the first grid cells.
        let first=15,second=15
        each((x,y)=>{
          const n=rank(x,y)
          second=min(second,max(first,n))
          first=min(first,n)
        })
        const z=second+show(.48,.23)*(15-second)
        shift((x,y)=>rank(x,y)<=z?[x,y]:null)
      }],
    ['geo-stripes','Diagonalstreifen','diagonal',
      'Schmale Lichtstreifen gleiten diagonal hinter dem Motiv vorbei.',
      ()=>behind(()=>{
        for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mod(x+y-trip(12),12)<2)dot(x,y)
      })],
    ['geo-spiral','Spirale','whirl',
      'Eine Spirale dreht sich auf und legt das Motiv von innen nach außen frei.',
      ()=>{
        const z=show(.6,.2)*34
        shift((x,y)=>{
          const u=x-c,v=(y-(h-1)/2)*2
          return hypot(u,v)+atan2(v,u)*1.6+5<z?[x,y]:null
        })
        if(z<31)for(let k=0;k<26;k++){
          const a=k*.24+z*.4,r=max(1,z-6+k*.2)
          dot(c+r*cos(a),(h-1)/2+r*sin(a)/2)
        }
      }]
  ])

  effects('Hackcenter',[
    ['hack-bits','Bitregen','rain',
      'Nullen und Einsen rieseln hinter dem Motiv herunter.',
      ()=>behind(()=>{
        for(let j=0;j<9;j++){
          const x=2+j*(w-3)/8.6,y=mod(hash(j)*(h+5)+trip(h+5,0,1+j%2),h+5)-2;
          (j+floor(i/6))%2?line(x,y-2,x,y+1):put('###/#.#/#.#/###',x,y+1,0)
        }
      })],
    ['hack-decode','Entschlüsseln','grid',
      'Rauschen verwandelt sich von links nach rechts in das lesbare Motiv.',
      ()=>{
        const e=show(.54,.28)*(w+6),k=floor(i)
        for(let y=2;y<h-2;y++)for(let x=0;x<w;x++){
          if(x<e-3)on(x,y)&&dot(x,y);
          else if(x<w-1&&hash(x*3+y*17+floor(k/2)*91)<.42)dot(x,y)
        }
        each((x,y)=>{
          if(x<e-3)dot(x,y)
        })
        line(e-3,0,e-3,b)
      }],
    ['hack-net','Netzwerk','radio',
      'Pakete laufen über Leitungen zwischen den vier Ecken des Motivs.',
      ()=>over(()=>{
        for(const x of [1,w-2])for(const y of [1,b-1])star(x,y,2)
        for(let j=0;j<3;j++){
          const z=trip(w-6,j/3)
          line(3+z,0,5+z,0)
          line(w-4-z,b,w-6-z,b)
        }
        for(const x of [0,w-1])dot(x,3+trip(h-6,x ? .5 : 0))
      })],
    ['hack-stream','Datenstrom','comet',
      'Bits strömen nach rechts und umfließen das Motiv.',
      ()=>behind(()=>{
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const u=floor(mod(x-trip(w,0,1+y%2),w))
          if(hash(u*7+y*57)<.26)dot(x,y)
        }
      })],
    ['hack-parity','Fehlerkorrektur','check',
      'Gekippte Bits werden Zeile für Zeile gefunden und berichtigt.',
      ()=>{
        const e=show(.56,.24)*(h+2)-1
        lay()
        for(let k=0;k<w*h;k++)if(floor(k/w)>e&&hash(k+3)<.13)px[k]^=1
        if(e<h)for(const x of [0,1,w-2,w-1])dot(x,e)
      }],
    ['hack-power','Stromausfall','flash',
      'Das Licht fällt aus, das Motiv glimmt kurz nach und springt wieder an.',
      ()=>{
        const z=1-.94*ease((q-.34)/.22)*(1-ease((q-.68)/.08))
        shift((x,y,k)=>hash(k)<z?[x,y]:null)
        if(q>.44&&q<.74){
          star(w-4,b-1,floor(i)%3===0?2:1)
          dot(w-5,b-1)
        }
      }],
    ['hack-prompt','Eingabezeile','scan',
      'Nach dem Prompt tippt sich das Motiv von links nach rechts. Der Cursor blinkt.',
      ()=>{
        const [a,e]=extent(),progress=unit(min((q-.12)/.5,(1-q)/.2))
        const edge=a+floor((e-a+1)*progress)
        shift((x,y)=>x<edge?[x,y]:null)
        if(a>=4)put('#../.#./..#/.#./#..',a-3,b/2+2)
        if(progress<1||floor(i/3)%2)line(min(edge,w-3),b-1,min(edge+2,w-1),b-1)
      }],
    ['hack-glyph','Pixelfehler','glitch',
      'Ganze Blöcke des Motivs springen kurz an eine falsche Stelle.',
      ()=>{
        const k=floor(i/2)
        shift((x,y)=>{
          const e=floor(x/8)+floor(y/4)*7,z=[1,2,5,6,9].includes(k)&&hash(e+k*13)<.4
          return z?[mod(x+round((hash(e+k)-.5)*22),w),y+round((hash(e+k+5)-.5)*4)]:[x,y]
        })
      }]
  ])

  effects('Feste',[
    ['fest-garland','Girlande','needle',
      'Bunte Wimpel hängen über dem Motiv und schaukeln.',
      ()=>over(()=>{
        for(let x=0;x<w;x++){
          const y=round(1.6*abs(sin(PI*x/(w/3))))
          dot(x,y)
          if(x%4===1){
            const s=round(sin(t+x*.25))
            dot(x,y+1)
            dot(x+1,y+1)
            dot(x+s,y+2)
          }
        }
      })],
    ['fest-candles','Kerzen','flame',
      'Links und rechts brennen Kerzen mit flackernder Flamme.',
      ()=>over(()=>{
        for(const [x,k] of [[2,0],[w-3,2]]){
          for(let y=5;y<h;y++)for(let u=-1;u<=1;u++)dot(x+u,y)
          const z=round(sin(3*t+k))
          dot(x,4,0)
          dot(x-1,4,0)
          dot(x+1,4,0)
          dot(x,3)
          dot(x,2)
          dot(x+z,2)
          dot(x+(sin(5*t+k)>0?z:0),1)
        }
      })],
    ['fest-gift','Geschenk','balloons',
      'Ein Geschenk springt auf und das Motiv kommt heraus.',
      ()=>{
        const z=ease((q-.14)/.4)*ease((1-q)/.26),s=ease((z-.15)/.85)
        const lid=b-6-round((h-6)*z),base=b-5+round(6*z)
        if(s>0)shift((x,y)=>[c+(x-c)*s,b-4+(y-b+4)*s-2*sin(PI*s)])
        if(base<=b){
          box(c-6,base,13,6)
          line(c,base,c,b)
        }
        line(c-7,lid,c+7,lid)
        put('.##...##./#..#.#..#/.#######.',c,lid-1,false)
      }],
    ['fest-sparkler','Wunderkerze','spark',
      'Ein sprühender Funke fährt die Umrisse des Motivs entlang.',
      ()=>{
        lay()
        const [left,right]=extent()
        // Project an orbit onto the nearest lit edge, skipping empty columns.
        const u=(left+right)/2-(2+(right-left)/2)*cos(t),v=b/2-(h/2+2)*sin(t)
        let distance=Infinity,x,y
        each((a,e)=>{
          if(on(a-1,e)&&on(a+1,e)&&on(a,e-1)&&on(a,e+1))return
          const d=(a-u)**2+(e-v)**2
          if(d<distance){x=a;y=e;distance=d}
        })
        if(x===undefined)return
        for(let j=0;j<7;j++){
          const a=j*2*PI/7+t*2,r=2+2*hash(j+floor(i))
          dot(x+r*cos(a),y+r*sin(a))
        }
        star(x,y,2)
      }],
    ['fest-globe','Schneekugel','iris',
      'Das Motiv steckt in einer Schneekugel, die jemand kräftig schüttelt.',
      ()=>{
        const z=max(0,sin(t))**2,d=round(2*z*sin(8*t))
        behind(()=>{
          for(let j=0;j<22;j++)dot(2+hash(j)*(w-4),mod(hash(j+9)*h+trip(h,0,1),h))
        })
        const o=px
        px=new Uint8Array(w*h)
        for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(o[y*w+x])dot(x+d,y)
        for(const s of sides)for(let y=0;y<h;y++){
          const r=c-3+3*sqrt(max(0,1-((y-(h-1)/2)/(h/2))**2))
          dot(c-.5+s*(r-.5)+d,y)
        }
      }],
    ['fest-stream','Luftschlangen','wave',
      'Gekringelte Luftschlangen rollen sich von oben hinter dem Motiv ab.',
      ()=>behind(()=>{
        const z=show(.6,.2)*(h+3)
        for(let j=0;j<6;j++)for(let y=0;y<z-hash(j)*3;y++)dot((j+.5)*w/6+2*sin(y*1.1+t+j),y)
      })],
    ['fest-lights','Lichterkette','marquee',
      'Eine durchhängende Lichterkette blinkt oben und unten abwechselnd.',
      ()=>over(()=>{
        for(let x=0;x<w;x++){
          const y=1.4*sin(PI*mod(x,w/2)/(w/2))
          if(x%2)dot(x,y)
          if(x%5===2&&(floor(x/5)+floor(i/2))%4<2)dot(x,y+1)
          if(x%5===0&&(floor(x/5)+floor(i/2))%4>1)star(x,b,1)
        }
      })],
    ['fest-cork','Sektkorken','bounce',
      'Ein Korken schießt schräg durchs Bild und zieht Schaum hinter sich her.',
      ()=>over(()=>{
        const z=unit(q*1.7),x=-3+z*(w+8),y=b-3-(h-2)*sin(PI*min(z*.62,1))
        put('.##/###/##.',x,y+1)
        for(let j=1;j<13;j++){
          const e=z-j*.035
          if(e>0&&q<.8)dot(-3+e*(w+8)+hash(j)*2,b-3-(h-2)*sin(PI*e*.62)+(q*9*hash(j+4)))
        }
      })]
  ])

  effects('Elemente',[
    ['elem-flood','Flut','water',
      'Wasser steigt bis über das Motiv, das unter der Oberfläche schwankt.',
      ()=>{
        const z=show(.55,.35),y0=h+1-(h-1)*z
        shift((x,y)=>[y>y0?x+1.3*sin(t*2+y*1.1):x,y])
        for(let x=0;x<w;x++){
          dot(x,y0+.8*sin(x*.6+2*t))
          if((x+floor(i))%7===0&&y0<b-2)dot(x,y0+2+hash(x)*(b-y0-2),1)
        }
      }],
    ['elem-melt','Schmelze','down',
      'Das Motiv schmilzt wie Wachs nach unten und erstarrt wieder.',
      ()=>{
        const z=ease((q-.17)/.4)*(1-ease((q-.64)/.36))
        shift((x,y)=>[x,min(b,y+z*(3+6*hash(x))*(y/h+.35))])
      }],
    ['elem-frost','Vereisung','snow',
      'Eis kriecht von den Rändern über das Bild und zerspringt.',
      ()=>{
        lay()
        const z=q<.7?ease(q/.7):0
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const e=min(x,w-1-x)/c
          if(e<z*.75&&hash(x*5+y*31)<.5*(1-e))px[y*w+x]=1
        }
        if(q>.7)for(let j=0;j<14;j++)dot(hash(j)*w+(hash(j)-.5)*20*(q-.7)*3,hash(j+9)*h+40*(q-.7)**2)
      }],
    ['elem-sand','Sandsturm','wind',
      'Sandkörner wehen das Motiv nach rechts davon und bringen es von links zurück.',
      ()=>{
        const z=q<.3?0:q<.65?ease((q-.3)/.35):1-ease((q-.65)/.3),s=q<.65?1:-1
        shift((x,y,k)=>[x+s*z*(14+46*hash(k)),y+z*3*sin(k+t*2)])
        if(z>.05)for(let j=0;j<12;j++)dot(trip(w,hash(j),3),hash(j+7)*h)
      }],
    ['elem-ember','Glutfunken','flame',
      'Am Boden glüht es, einzelne Funken steigen am Motiv vorbei auf.',
      ()=>behind(()=>{
        for(let x=0;x<w;x++)if(sin(x*1.3+2*t)+sin(x*.7-t)>.2)dot(x,b)
        for(let j=0;j<10;j++){
          const z=mod(q+hash(j),1)
          if(hash(j+floor(i))>.15)dot(hash(j+20)*w+2*sin(z*7+j),b-z*(h+1))
        }
      })],
    ['elem-signal','Rauchzeichen','echo',
      'Rauchwolken steigen im Takt hinter dem Motiv auf und verwehen.',
      ()=>behind(()=>{
        for(let j=0;j<5;j++){
          const z=mod(q+j/5,1),r=1+z*3
          ell((j+.5)*w/5+3*sin(z*3+j),b-z*(h+3)+1,r*1.5,r*.8)
        }
      })],
    ['elem-twister','Wirbelsturm','whirl',
      'Ein Wirbelsturm fegt durchs Bild und schleudert das Motiv dabei hoch.',
      ()=>{
        const x=trip(w+24)-12
        shift((u,y)=>{
          const d=u-x,z=Math.exp(-(d*d)/34)
          return [u+z*7*sin(i*1.3+y),y-z*5*abs(cos(i+u))]
        })
        for(let y=0;y<h;y++){
          const r=(h-y)*.55+.5
          for(let u=-r;u<=r;u+=1)if((floor(u*1.5+y+i*2))%3===0)dot(x+u+sin(y*.7+t*3),y)
        }
      }],
    ['elem-vines','Ranken','leaf',
      'Ranken wachsen von beiden Seiten um das Motiv und treiben Blätter.',
      ()=>behind(()=>{
        const z=show(.6,.2)*c
        for(let k=0;k<z;k++)for(const s of sides){
          const x=c+s*(c-k)-(s>0?1:0),y=(s>0?1:-1)*(b/2-.6)*cos(k*.33)+(h-1)/2
          dot(x,y)
          if(k%5===3&&k<z-2){
            dot(x+s,y-1)
            dot(x,y-1)
            dot(x-s,y+1)
          }
        }
      })]
  ])

  globalThis.PlusFX={packs,effectTips}
})()
