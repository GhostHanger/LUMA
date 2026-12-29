// Add a miniature game HUD or an arcade transition to a frame of the motif.
(() => {
  const effects=[
    ['xp','XP-Leiste','xp'],['lock','Zielmodus','target'],['portal','Portale','portal'],['life','Extraleben','life'],
    ['level','Level-up','level'],['crt','Röhren-TV','crt'],['paddle','Ballwechsel','paddle'],['boost','Turbo','boost']
  ]
  const {min,max,round,floor,abs,cos,sin,PI}=Math
  function frame(src,w,h,effect,t){
    const out=new Uint8Array(w*h),r=t*2*PI,cx=(w-1)/2,cy=(h-1)/2
    const put=(x,y,v=1)=>{
      x=round(x);y=round(y)
      if(x>=0&&x<w&&y>=0&&y<h)out[x+w*y]=v
    }
    function stamp(x,y,rows){
      for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
        const s=rows[j][i]
        if(s!==' ')put(x+i,y+j,s==='#'?1:0)
      }
    }
    const spread=1-(1-min(1,2.1*t,3.8*(1-t)))**2
    const boost=max(0,sin(r))**3
    const rise=min(1,3.4*t,6*(1-t))
    const yScan=round((h+2)*t)-2
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(!+src[y*w+x])continue
      switch(effect){
        case 'portal':
          if(abs(x-cx)<=(cx+4)*spread-2)put(x,y)
          break
        case 'crt':
          if(abs(y-cy)<=cy*rise+.5)put(x+(y===yScan?2:0),y)
          break
        case 'boost':put(x+boost*(3+(y-cy)*.38),y);break
        default:put(x,y)
      }
    }
    switch(effect){
      case 'xp':{
        // Segmented health bar. The final segment unlocks a pair of stars.
        const end=min(w-3,round(1+(w-4)*t*1.35))
        for(let x=1;x<w-1;x++)put(x,h-1,+(x<=end&&(x-1)%4!==3))
        for(const x of [0,w-1]){put(x,h-2);put(x,h-1)}
        if(end<w-3)put(end,h-2)
        else for(const x of [2,w-3])for(let i=-1;i<=1;i++){put(x+i,1);put(x,1+i)}
        break
      }
      case 'lock':{
        const zoom=(1+cos(r))/2
        for(const s of [-1,1])for(const d of [-1,1]){
          const x=cx+s*(cx-(cx-4)*zoom**3),y=cy+d*(cy-2*zoom**3)
          for(let j=0;j<3;j++){put(x-j*s,y);put(x,y-j*d)}
          if(zoom>.8){put(cx+2*s,cy);put(cx,cy+2*d)}
          else {put(cx+2*s,cy+d*cy);put(cx+s*cx,cy+d)}
        }
        break
      }
      case 'portal':
        for(const s of [-1,1]){
          const edge=cx+s*(1+(cx+2)*spread)
          for(let y=0;y<h;y++){
            const offset=2*sin(PI*y/(h-1))
            put(edge+s*offset,y)
            if((y+floor(t*24))%4!==0)put(edge,y)
          }
          put(edge+s*3,cy+cy*sin(r*3));put(edge+s*5,cy-cy*sin(r*3))
        }
        break
      case 'life':{
        const x=round(-3+(w+5)*t), y=round(h-3-(h-3)*abs(sin(r*1.5)))
        stamp(x-3,y-1,[' ..... ','.##.##.','.#####.',' .###. ','  .#.  ','   .   '])
        if(y>=h-4){put(x-4,y);put(x+4,y);put(x-5,y-1);put(x+5,y-1)}
        break
      }
      case 'level':
        for(const edge of [2,w-3])for(let j=-1;j<4;j++){
          const y=5*j+4-round(10*t)
          for(let k=-2;k<=2;k++)put(edge+k,y+abs(k))
        }
        break
      case 'crt':
        if(rise<1)for(let x=0;x<w;x++){
          if(abs(x-cx)<=min(1,rise*2+.15)*cx)put(x,cy+round(rise*cy))
        }
        else for(let x=0;x<w;x+=3)put(x,yScan)
        break
      case 'paddle':{
        const u=1-abs(2*t-1),x=1+u*(w-4),y=cy+(cy-2)*cos(3*r)
        for(let j=-2;j<=2;j++){
          put(0,cy+(cy-2)*cos(r)+j)
          put(w-1,cy+(cy-2)*cos(3*r)+j)
        }
        stamp(x-1,y-1,[' .. ','.##.','.##.',' .. '])
        break
      }
      case 'boost':
        for(let j=0;j<3;j++){
          const x=round((w+9)*((t*2+j/3)%1))-6
          for(let k=0;k<4;k++){
            put(x+k,k);put(x+k,h-1-k)
            if(k<3){put(x+k-4,k);put(x+k-4,h-1-k)}
          }
        }
        break
    }
    return out
  }
  globalThis.GameFX={effects,frame}
})()
