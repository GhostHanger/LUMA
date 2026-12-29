// The USB speed code stays in the range 1…8. Calibration affects only the viewer.
(() => {
  // Start faster for this CH583 than the legacy LS32 estimates. The badge does
  // not report a playback clock, so the editable factors below carry measurements.
  const frameRates = [0,2.4,2.6,4,4.8,5.6,9,15,30]
  const scrollRates = [0,5,8,12,16,22,30,44,65]
  const groups = ['scroll','scroll','vertical','vertical',null,'animation','snow','curtain','laser']
  const names = {scroll:'Laufschrift',vertical:'Hoch & Runter',animation:'Animationen',snow:'Schnee',curtain:'Vorhang',laser:'Laser'}
  const factors = {}
  function load(values) {
    for(const group of Object.keys(names)) {
      const row = values?.[group]
      factors[group]=Array.from({length:9},(_,i)=>{
        const v=row?.[i]
        return Number.isFinite(v)&&v>=.1&&v<=8?v:1
      })
    }
  }
  load()
  function set(group,speed,factor,all=false){
    if(!Object.hasOwn(names,group)||!(Number.isInteger(speed)&&speed>=1&&speed<=8)||
      !Number.isFinite(factor)||factor<.1||factor>8)throw new RangeError('Ungültiger Tempofaktor')
    if(all)factors[group].fill(factor,1)
    else factors[group][speed]=factor
  }
  function fps(speed) { return frameRates[speed]*factors.animation[speed] }
  // The badge repeats a single sequence at a single rate. Fit whole passes of
  // both effects into that loop so neither jumps when the sequence restarts.
  // Use nominal rates here so viewer calibration never changes the USB data.
  function duet(first,second,length,limit) {
    const low=frameRates[Math.min(first,second)],high=frameRates[Math.max(first,second)]
    // For close settings a full extra pass would nearly double the speed or
    // require many repetitions. Finish the quicker movement a little earlier
    // and hold its last frame until the slower one finishes.
    if(high/low<1.25){
      const short=Math.round(length*low/high)
      return {count:length,outputSpeed:Math.min(first,second),cycles:[1,1],
        active:first<second?[length,short]:[short,length]}
    }
    let best=Infinity,plan
    // Try nearby integer ratios. Longer loops cost memory and time in a playlist.
    for(let slow=1;slow<=5;slow++){
      const target=slow*high/low
      for(let fast=Math.max(slow+1,Math.floor(target));fast<=Math.ceil(target);fast++){
        // Geometric mean balances the relative error of the two periods.
        const seconds=length*Math.sqrt(slow*fast/(low*high))
        for(let rate=1;rate<frameRates.length;rate++){
          // Ease into the frame limit over the last 5% of space. A hard cut
          // makes adjacent speed settings identical on very long scrolls.
          const wanted=seconds*frameRates[rate],knee=.95*limit
          const samples=wanted<=knee?wanted:knee+.4*(wanted-knee)
          const count=Math.min(limit,Math.round(samples))
          if(count<5*fast)continue
          const scale=length*frameRates[rate]/count
          const error=Math.max(Math.abs(Math.log(slow*scale/low)),Math.abs(Math.log(fast*scale/high)))
          // Prefer enough samples for smooth motion without filling the badge.
          const undersampled=Math.max(0,1-count/(fast*16))
          const skipped=Math.max(0,1-count/(length*slow))
          const score=error+.025*(slow-1)+.04*count/limit+.24*undersampled**2+.18*skipped**2
          if(score<best){
            best=score
            plan={count,outputSpeed:rate,cycles:first<second?[slow,fast]:[fast,slow],active:[count,count]}
          }
        }
      }
    }
    return plan
  }
  function timing(mode,speed,frames,w,sw){
    const group=mode===5&&frames===1?null:groups[mode]
    const factor=group?factors[group][speed]:1
    let baseDuration=3000
    if(group==='animation')baseDuration=1000*frames/frameRates[speed]
    else if(group==='scroll')baseDuration=(w+Math.ceil(sw/8)*8)*1000/scrollRates[speed]
    else if(group)baseDuration=5000/(.55+speed*.26)
    return {group,baseDuration,duration:baseDuration/factor,factor}
  }
  // Reject double-taps and missed cycles. Average the accepted intervals to
  // cancel out hand jitter at their shared endpoints.
  function measure(taps) {
    if(taps.length<2)return null
    const gaps=taps.slice(1).map((t,i)=>t-taps[i]).filter(d=>Number.isFinite(d)&&d>=100)
    if(!gaps.length)return null
    const middle=gaps.slice().sort((a,b)=>a-b)[Math.floor((gaps.length-1)/2)]
    const keep=gaps.filter(d=>d>middle*.62&&d<middle*1.52)
    return {ms:keep.reduce((n,d)=>n+d,0)/keep.length,cycles:keep.length}
  }
  globalThis.Tempo={names,factors,load,set,fps,duet,timing,measure}
})()
