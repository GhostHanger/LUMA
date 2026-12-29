'use strict'
const Calibration = (() => {
  let session=null
  const seconds=ms=>(ms/1000).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' s'
  function status(p) {
    $('sync').hidden=!p.group||tab==='art'
    if(!p.group)return
    $('sync').innerHTML=ico('watch',15)+'≈ '+seconds(p.duration)+' · Abgleichen'
  }
  function open(){
    const p=selected()
    if(!p.group)return
    const group=twoSpeeds(p.m)&&!p.firstStatic?'Beide Effekte · Schild':Tempo.names[p.group]
    session={p,phase:0,last:0,factor:p.factor,taps:[],lastFrame:null}
    dialog('Vorschautempo abgleichen',`<div class="syncLabel">${group} · Stufe ${p.outputSpeed} von 8</div>
      <canvas id="syncPreview" aria-label="Vorschau mit angepasstem Tempo"></canvas>
      <div class="row"><label for="ratio">Eine Runde</label><strong id="cycleTime"></strong></div>
      <input id="ratio" aria-label="Vorschaugeschwindigkeit" type="range" min="-1000" max="903" step="1">
      <div class="space dim"><span>Langsamer</span><span id="ratioLabel"></span><span>Schneller</span></div>
      <p class="message">Spiele dasselbe Motiv auf dem Schild einzeln ab. Tippe bei jeder Wiederholung auf „Runde“. Nach drei oder mehr Runden ist der Vergleich genauer.</p>
      <div class="row"><button id="tap" data-a="tap" class="secondary">${ico('watch',16)} Runde <kbd>Leertaste</kbd></button>
        <span class="dim" id="measurement">Bereit</span>${button('resetSync','undo','Schätzung wiederherstellen')}</div>
      <div class="row">${toggle('allRates','Für alle Stufen dieser Gruppe',false)}</div>
      <div class="message syncNote">Nur die Vorschau in diesem Browser ändert sich. Die Tempostufe auf dem Schild bleibt gleich.</div>`,'saveSync','Übernehmen')
    $('ratio').oninput=e=>{
      session.taps=[]
      $('measurement').textContent='Manuell'
      session.factor=10**(+e.target.value/1000)
      refresh(false)
    }
    refresh()
  }
  function refresh(reposition=true){
    const {p,factor}=session
    const duration=p.baseDuration/factor
    $('cycleTime').textContent=seconds(duration)
    $('ratioLabel').textContent=Math.round(factor*100)+' %'+(p.group==='animation'?' · '+(1000*p.frames.length/duration).toLocaleString('de-DE',{maximumFractionDigits:1})+' Bilder/s':'')
    if(reposition)$('ratio').value=roundLog(factor)
    range($('ratio'))
  }
  const roundLog=factor=>Math.round(Math.log10(factor)*1000)
  function tap(){
    const s=session,now=performance.now()
    if(s.taps.length&&now-s.taps.at(-1)<100)return
    if(s.taps.length&&now-s.taps.at(-1)>Math.max(s.p.duration*12,90000))s.taps=[]
    s.taps.push(now)
    s.phase=0;s.last=0;s.lastFrame=null
    const m=Tempo.measure(s.taps)
    if(!m){$('measurement').textContent='Runde läuft …';return}
    const factor=s.p.baseDuration/m.ms
    if(factor<.1||factor>8){
      $('measurement').textContent='Bitte neu starten'
      s.taps=[];return
    }
    s.factor=factor
    $('measurement').textContent=m.cycles+(m.cycles===1?' Runde':' Runden')+' · '+seconds(m.ms)
    refresh()
  }
  function reset(){
    session.taps=[];session.factor=1
    $('measurement').textContent='Schätzung'
    refresh()
  }
  function paint(time){
    const s=session
    if(!s||!modal.open||!$('syncPreview'))return
    const dt=s.last?time-s.last:0
    s.last=time
    s.phase=(s.phase+dt*s.factor/s.p.baseDuration)%1
    const bits=LED.preview(s.p,s.phase*s.p.duration)
    const token=bits.join('')
    if(token!==s.lastFrame){mini($('syncPreview'),bits);s.lastFrame=token}
  }
  function save(){
    const {p,factor}=session
    const phase=elapsed/p.duration
    Tempo.set(p.group,p.outputSpeed,factor,$('allRates').checked)
    savePreferences()
    modal.close();update()
    elapsed=phase*selected().duration
    toast('Vorschautempo in diesem Browser gesichert.')
  }
  return {status,open,tap,reset,paint,save}
})()
