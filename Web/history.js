'use strict'
const Transfers=(()=>{
  const date=ms=>new Date(ms).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'})
  let enabled=true,unreadable=false,entries=[],selectedIndex=0,plans=[],started=0
  function load(payload){
    enabled=!!payload.enabled
    unreadable=!!payload.unreadable
    entries=[]
    for(const entry of payload.entries||[]){
      try{
        const p=LED.validate(JSON.parse(entry.text))
        if(!Number.isFinite(entry.time))throw Error()
        entries.push({time:entry.time,p})
      }catch{unreadable=true}
    }
    $('recent').dataset.last=enabled&&entries.length?'Zuletzt aus diesem Browser gesendet · '+date(entries[0].time):'Sendeverlauf'
    if(modal.open&&$('logBody'))open()
  }
  function connect(){
    if(enabled&&entries.length&&!modal.open)toast($('recent').dataset.last)
  }
  function open(){
    const empty=unreadable?'Einträge im Verlauf sind nicht lesbar.':enabled?'Nach der nächsten erfolgreichen Übertragung findest du hier deine Playlist.':'Der Sendeverlauf ist ausgeschaltet.'
    dialog('Sendeverlauf',`<p>Luma merkt sich bis zu zehn unterschiedliche Playlists in diesem Browser. Das Schild lässt sich nicht auslesen.</p>
      <div id="logBody">${entries.length?`<div class="logList">${entries.map(({p,time},i)=>
        textButton('logSelect:'+i,`<b>${html(p.title)}</b><small>${date(time)}</small>`,'')).join('')}</div>
        <div class="logPreview"><canvas id="logCanvas"></canvas><div id="logItems"></div></div>`:
        `<div class="logEmpty">${ico('history',26)}${empty}</div>`}</div>
      <div class="row">${toggle('remember','Lokal speichern',enabled)}
      ${entries.length||unreadable?textButton('clearHistory','Verlauf leeren …','plain red'):''}</div>
      ${entries.length?'<p class="message">Laden ersetzt den Entwurf im Browser. Mit „Rückgängig“ kommst du zurück.</p>':''}`,
      entries.length?'logLoad':'','Als Entwurf laden')
    $('remember').onchange=e=>tell('keepLog',{enabled:e.target.checked})
    if(entries.length)select(0)
  }
  function select(i){
    selectedIndex=i
    const {p}=entries[i]
    plans=LED.compile(p).plans
    started=performance.now()
    modal.querySelectorAll('.logList button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
    $('logItems').innerHTML=p.items.map((m,j)=>`<div>${j+1} · ${html(label(m))}</div>`).join('')
  }
  function paint(time){
    const canvas=$('logCanvas')
    if(!canvas||!plans.length)return
    let ms=Math.max(0,time-started)%plans.reduce((s,p)=>s+p.duration,0)
    for(const [i,p] of plans.entries()){
      if(ms<p.duration){
        const bits=LED.preview(p,ms)
        const key=bits.join('')
        if(canvas.dataset.key!==key){
          mini(canvas,bits,entries[selectedIndex].p)
          canvas.dataset.key=key
        }
        if(canvas.dataset.item!==String(i)){
          canvas.dataset.item=i
          Array.from($('logItems').children).forEach((el,j)=>el.classList.toggle('playing',j===i))
        }
        break
      }
      ms-=p.duration
    }
  }
  function restore(){
    checkpoint()
    project=structuredClone(entries[selectedIndex].p)
    modal.close()
    choose(0)
    store()
  }
  return {load,open,select,restore,paint,connect,get enabled(){return enabled}}
})()
