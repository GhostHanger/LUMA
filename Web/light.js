// The firmware stores one global brightness code per playlist. Keep the
// artwork intact and optionally vary the number of lit LEDs in the output.
globalThis.BadgeLight = (() => {
  const codes={25:0x40,50:0x20,75:0x10,100:0x00}
  const nearest=value=>25*Math.max(1,Math.round(value/25))
  // Keep fine settings in the source file. Basic mode only renders and
  // transmits unmasked pictures at the nearest physical brightness step.
  function output(project,advanced=false){
    if(advanced)return project
    const {raster,...basic}=project
    basic.brightness=nearest(project.brightness)
    return basic
  }
  function settings(project) {
    const value=project.brightness
    const raster=project.raster===true && value%25!==0
    const level=raster?25*Math.ceil(value/25):nearest(value)
    return {level,code:codes[level],raster,keep:raster?value/level:1,preview:raster?level:value}
  }

  // Ordered spatial dithering. A fixed rank per LED avoids alternating
  // whole frames. Reuse the order for every clip of the same dimensions.
  const orders=new Map()
  function order(width,height) {
    const key=width+':'+height
    if(orders.has(key))return orders.get(key)
    const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
    const positions=Array.from({length:width*height},(_,i)=>i)
    const rank=positions.map(i=>{
      const x=i%width,y=Math.floor(i/width)
      return bayer[(x&3)+4*(y&3)]+((Math.imul(i,2654435761)>>>0)/4294967296)
    })
    positions.sort((a,b)=>rank[a]-rank[b])
    if(orders.size>=16)orders.delete(orders.keys().next().value)
    orders.set(key,positions)
    return positions
  }
  function mask(source,width,keep) {
    if(keep===1)return source
    const out=new Uint8Array(source.length)
    let lit=0
    for(const bit of source)lit+=+bit
    if(!lit)return out
    let count=Math.max(1,Math.round(lit*keep))
    for(const i of order(width,source.length/width))if(+source[i]){
      out[i]=1
      if(!--count)break
    }
    return out
  }
  return {settings,mask,output}
})()
