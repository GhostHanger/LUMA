'use strict'

// Keep clusters such as 👩‍💻 together. The original bitmap font still takes
// precedence, so a saved design only needs local fonts for additional glyphs.
globalThis.LumaUnicode=(()=>{
  const segmenter=typeof Intl.Segmenter==='function'
    ? new Intl.Segmenter(undefined,{granularity:'grapheme'}) : null
  function split(text){
    if(/^[\x00-\x7f]*$/.test(text))return Array.from(text)
    if(segmenter)return Array.from(segmenter.segment(text),part=>part.segment)
    const parts=[]
    for(const ch of text){
      if(parts.length&&(/[\p{Mark}\p{Emoji_Modifier}\u200d]/u.test(ch)||parts.at(-1).endsWith('\u200d')))
        parts[parts.length-1]+=ch
      else parts.push(ch)
    }
    return parts
  }

  // Match the editor's maxlength (UTF-16) without splitting a pasted cluster
  // when importing a longer string. Bound work even for a very large file.
  function truncate(text,limit){
    if(text.length<=limit)return text
    let result=''
    for(const part of split(text.slice(0,limit+2))){
      if(result.length+part.length>limit)break
      result+=part
    }
    return result
  }

  const cache=new Map()
  const W=128,H=80
  let context, blanks
  function paint(text){
    context.clearRect(0,0,W,H)
    context.fillText(text,W/2,54,W-8)
    const data=context.getImageData(0,0,W,H).data
    let left=W,right=-1,top=H,bottom=-1,color=false
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=4*(y*W+x)
      if(data[i+3]<32)continue
      if(data[i]||data[i+1]||data[i+2])color=true
      left=Math.min(left,x);right=Math.max(right,x)
      top=Math.min(top,y);bottom=Math.max(bottom,y)
    }
    if(right<left)return null
    return {data,left,top,width:right-left+1,height:bottom-top+1,color}
  }

  // Sample the actual ink, including accents and descenders. Average the
  // coverage in each LED rather than losing fine lines to nearest-neighbour scaling.
  function reduce({data,left,top,width,height,color},size){
    const scale=Math.min(1,size/height,(size+3)/width)
    const w=Math.max(1,Math.round(width*scale))
    const h=Math.max(1,Math.round(height*scale))
    const coverage=[]
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const x0=left+Math.round(x*width/w),x1=left+Math.round((x+1)*width/w)
      const y0=top+Math.round(y*height/h),y1=top+Math.round((y+1)*height/h)
      let sum=0
      for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
        const k=4*(j*W+i)
        // A colour emoji often has an opaque face. Preserve dark details
        // (e.g. eyes) by taking brightness into account as well as alpha.
        const light=color?(2*data[k]+3*data[k+1]+data[k+2])/(6*255):1
        sum+=data[k+3]*light
      }
      coverage.push(sum/((x1-x0)*(y1-y0)))
    }
    const threshold=Math.max(...coverage)*.48
    const rows=Array(h).fill(0)
    for(let i=0;i<coverage.length;i++)if(coverage[i]>=threshold)
      rows[Math.floor(i/w)]|=1<<(w-1-i%w)
    return {rows,w,y:Math.floor((11-h)/2)}
  }

  function raster(text,font){
    if(typeof document==='undefined'||/[\p{Cn}\p{Cs}\p{Cc}]/u.test(text))return null
    const size=font==='tiny'?5:font==='tall'?9:7
    const key=size+':'+text
    if(cache.has(key))return cache.get(key)
    let result=null
    try{
      if(context===undefined){
        const canvas=document.createElement('canvas')
        canvas.width=W;canvas.height=H
        context=canvas.getContext('2d',{willReadFrequently:true})
        if(context){
          context.font='500 40px system-ui, sans-serif'
          context.textAlign='center'
        }
      }
      if(!context)return null
      // Some systems draw an identical box for every unavailable character.
      blanks??=['\u0378','\u{10ffff}'].map(paint).filter(Boolean)
      const glyph=paint(text)
      if(glyph&&!blanks.some(b=>b.width===glyph.width&&b.height===glyph.height&&
        b.data.every((byte,i)=>glyph.data[i]===byte)))result=reduce(glyph,glyph.color&&size===7?9:size)
    }catch{ /* Canvas readback can be blocked by browser privacy settings. */ }
    if(cache.size>=2048)cache.delete(cache.keys().next().value)
    cache.set(key,result)
    return result
  }
  return {split,truncate,raster}
})()
