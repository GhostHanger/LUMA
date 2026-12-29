// Pick up to four different scenes without shortening a loop. Before taking a
// candidate, leave enough bytes for the smallest remaining clips and all pins.
globalThis.shuffleScenes=(pool,h,previous=[],pins=new Set(),random=Math.random)=>{
  const length=a=>a.frames.length
  const shortest=(list,n)=>list.slice(0,n).reduce((sum,a)=>sum+length(a),0)
  const sorted=pool.slice().sort((a,b)=>length(a)-length(b))
  let budget=Math.floor((8192-64)/(6*h))
  let count=Math.min(4,sorted.length)
  while(count&&shortest(sorted,count)>budget)count--
  const slots=Array(count).fill(null)
  for(const i of pins){
    slots[i]=previous[i]
    budget-=length(slots[i])
  }
  let remaining=count-pins.size
  for(let i=0;i<count;i++){
    if(slots[i])continue
    const available=sorted.filter(a=>!slots.includes(a))
    const cheapest=shortest(available,remaining-1)
    const eligible=available.filter((a,j)=>j<remaining-1||length(a)+cheapest<=budget)
    const fresh=eligible.filter(a=>!previous.includes(a))
    const other=eligible.filter(a=>a!==previous[i])
    const choices=fresh.length?fresh:other.length?other:eligible
    slots[i]=choices[Math.floor(random()*choices.length)]
    budget-=length(slots[i])
    remaining--
  }
  return slots
}
