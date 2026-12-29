'use strict'
const $=id=>document.getElementById(id)
const html=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const button=(act,icon,label,cls='icon',size=18)=>`<button data-a="${act}" aria-label="${label}" class="${cls}">${ico(icon,size)}</button>`
const textButton=(act,label,css='secondary')=>`<button data-a="${act}" class="${css}">${label}</button>`
const option=(id,choices,value)=>`<div class="selection"><select id="${id}" aria-label="${({font:'Schrift',panelSize:'Displaygröße',tint:'Vorschaufarbe',appearance:'Erscheinungsbild'})[id]}">${Object.entries(choices).map(([v,n])=>`<option value="${v}" ${v==value?'selected':''}>${n}</option>`).join('')}</select>${ico('chevron',15)}</div>`
const modKey=/Mac|iPad|iPhone/.test(navigator.platform)?'⌘':'Strg+'
const shortcuts={undo:modKey+'Z',redo:modKey+'⇧Z',save:modKey+'S',open:modKey+'O',send:modKey+'↵',
  play:'Leertaste',tap:'Leertaste'}
const modal=$('modal'), menu=$('menu'), led=$('led')
const unicodeCat='ᓚᘏᗢ'
let art=makeArt(44,11), project=LED.project(art), index=0, frame=0, tab='text', tool='pencil', data
let usb={state:'scanning',count:0,model:'',connection:''}, sendTarget=null, hasDraft=false
let playing=false, playlist=false, elapsed=0, lastTime=0, lastKey='', lastDraw=0, stroke, dragIndex=-1, sending=false
let undo=[], redo=[], lastEdit=0, groupKey='', toastTimer, storeId=0
let effectPage=-1, editingSecond=false, secondPage=2, remix=null
const systemDark=matchMedia('(prefers-color-scheme: dark)')
let appearance='system',advancedLight=false
function applyTheme(choice){
  appearance=['light','dark'].includes(choice)?choice:'system'
  const dark=appearance==='system'?systemDark.matches:appearance==='dark'
  document.documentElement.dataset.theme=dark?'dark':'light'
  const target=$('theme')
  target.innerHTML=ico(dark?'sun':'moon',18)
  target.setAttribute('aria-label',dark?'Hellen Modus einschalten':'Dunkelmodus einschalten')
  if(data)rail()
}
systemDark.addEventListener('change',()=>{if(appearance==='system')applyTheme('system')})
const current=()=>project.items[index]
const selected=()=>data.plans[index]
const state=()=>JSON.stringify({project,index,frame})
const isCustom=m=>LED.specials.some(e=>e[0]===m.effect)
const twoSpeeds=m=>!!m.secondEffect&&!LED.isSequence(m.secondEffect)
const effectNames=new Map([...LED.effects,...LED.specials,...LED.sequence].map(([key,name])=>[key,name]))
const groupNames=['Bewegung','Übergänge',...FX.groups.map(([name])=>name)]
const specialPage=id=>Math.floor(LED.specials.findIndex(row=>row[0]===id)/8)
const needsPlayback=m=>m.blink||m.border||!!m.secondEffect||(m.effect==='frames'?m.frames.length>1:m.effect!=='still')
function soloEffect(m){
  if(m.frames.length ? m.frames.length>1||m.frames[0].includes('1') : m.text.trim())return ''
  return [m.effect,m.secondEffect].filter(id=>id&&id!=='still'&&id!=='frames')
    .map(id=>effectNames.get(id)).join(' + ')||(m.border?'Laufrahmen':'')
}
const label=m=>m.name||m.text.trim()||soloEffect(m)||(m.frames.length?'Pixelmotiv':'Neuer Text')
function tell(event,values={}){
  return LumaFiles.handle(event,values)
}
async function requestBadge(anchor){
  anchor.disabled=true
  try{
    await LumaHID.choose()
  }catch(error){
    if(anchor.isConnected){
      const hint=$('usbDiagnosis').querySelector('p')
      hint.textContent=error.name==='AbortError'
        ?'Kein Schild ausgewählt. Prüfe das USB-Datenkabel und versuche es erneut.'
        :error.message
    }
  }finally{anchor.disabled=false}
}
async function transfer(values){
  const guard=e=>{e.preventDefault();e.returnValue=true}
  window.addEventListener('beforeunload',guard)
  try{
    await LumaHID.send(values,value=>window.lumaEvent('progress',value))
  }catch(error){
    window.lumaEvent('error',error)
    return
  }finally{
    window.removeEventListener('beforeunload',guard)
  }
  window.lumaEvent('sent',!values.remember||LumaFiles.record(values.project))
}
function savePreferences(changes={}){
  return tell('preferences',{text:JSON.stringify({appearance,advancedLight,favorites:[...Library.favorites],
    setFavorites:[...SetGallery.favorites],timing:Tempo.factors,...changes})})
}
function loadPreferences(text){
  try{
    const prefs=JSON.parse(text)
    advancedLight=prefs.advancedLight===true
    applyTheme(prefs.appearance)
    for(const [saved,list] of [[prefs.favorites,Library.favorites],[prefs.setFavorites,SetGallery.favorites]]){
      if(!Array.isArray(saved))continue
      list.clear()
      for(const id of saved)if(typeof id==='string')list.add(id)
    }
    Tempo.load(prefs.timing)
  }catch{toast('Vorschau-Einstellungen konnten nicht geladen werden.')}
}
function toast(msg){
  clearTimeout(toastTimer)
  $('toast').textContent=msg
  $('toast').hidden=false
  toastTimer=setTimeout(()=>$('toast').hidden=true,3600)
}
function checkpoint(key=''){
  const time=Date.now()
  if(!key||groupKey!==key||time-lastEdit>700) {
    undo.push(state())
    if(undo.length>60)undo.shift()
  }
  redo=[]; lastEdit=time; groupKey=key
}
function restore(from,to){
  if(!from.length)return
  const refocus=document.activeElement.id==='text'
  to.push(state())
  const s=JSON.parse(from.pop())
  project=s.project;index=s.index;frame=s.frame;groupKey=''
  view();store()
  if(refocus&&$('text')){
    const input=$('text')
    input.focus()
    input.setSelectionRange(input.value.length,input.value.length)
  }
}
function savedStatus(ok){
  const badge=$('saved')
  badge.hidden=false
  badge.title=ok?'Entwurf in diesem Browser gesichert':'Entwurf nicht gesichert. Lade eine Projektkopie herunter.'
  badge.setAttribute('aria-label',badge.title)
  badge.classList.toggle('red',!ok)
  badge.innerHTML=ok?ico('saved',16):'Nicht gesichert'
}
function store(){
  hasDraft=true
  if(!$('saved').classList.contains('red'))$('saved').hidden=true
  tell('store',{storeId:++storeId,text:JSON.stringify(project)})
}
function range(input){
  input.style.setProperty('--val',((input.value-input.min)/(input.max-input.min)*100)+'%')
}
function sameDevice(target){
  return usb.state==='ready'&&target?.state==='ready'&&usb.connection===target.connection&&usb.model===target.model
}
function usbInfo(){
  const {state,count,model}=usb
  switch(state){
    case 'permission':return ['USB verbinden','Noch kein Schild verbunden','Verbinde dein Schild per USB und erlaube dem Browser den Zugriff.']
    case 'unsupportedBrowser':return ['USB-Hilfe','USB nicht verfügbar',!window.isSecureContext?
      'Für USB braucht Luma eine sichere Verbindung. Öffne die Seite über HTTPS oder den lokalen Starter in Chrome oder Edge am Computer.':
      'Dieser Browser unterstützt kein WebHID. Zum Übertragen aufs Schild öffne Luma in Chrome oder Edge am Computer.']
    case 'blocked':return ['USB-Hilfe','USB-Zugriff gesperrt','Der Browser blockiert WebHID auf dieser Seite. Öffne Luma direkt in Chrome oder Edge am Computer und prüfe die Websiteberechtigungen für HID-Geräte.']
    case 'scanning':return ['USB-Suche …','USB-Geräte werden gesucht …','']
    case 'ready':return ['USB verbunden',model+' über USB verbunden','']
    case 'multiple':return ['Mehrere Schilder',count+' USB-Schilder erkannt','Lass nur das Schild angeschlossen, auf das du übertragen möchtest.']
    case 'missing':return ['Kein Schild','Kein USB-Schild erkannt','Schließe das Schild mit einem USB-Datenkabel an. Wähle es bei Bedarf erneut aus.']
    case 'unsupported':return ['USB prüfen','Gerät nicht unterstützt'+(model?' · '+model:''),'Verbinde ein Schild vom Typ CH583, CH546 oder LS32 mit passender USB-Schnittstelle.']
    default:return ['USB prüfen','USB-Schnittstelle nicht verfügbar'+(model?' · '+model:''),'Schließe andere LED-Apps und verbinde das Schild erneut. Prüfe die USB-Freigabe im Browser.']
  }
}
function usbDetails(){
  const [,title,hint]=usbInfo()
  return `<span class="usbIcon">${ico(usb.state==='ready'?'saved':'usb',20)}</span>
    <div><strong>${html(title)}</strong>${hint?'<p>'+html(hint)+'</p>':''}
    ${LumaHID.isSupported&&!['ready','multiple','scanning'].includes(usb.state)?
      textButton('chooseBadge',ico('usb',16)+'USB-Schild auswählen','secondary'):''}</div>`
}
function usbCard(){
  return `<div id="usbDiagnosis" role="status" aria-atomic="true" data-state="${html(usb.state)}">${usbDetails()}</div>`
}
function status(){
  const [label,title]=usbInfo()
  $('status').dataset.state=usb.state
  $('status').classList.toggle('connected',usb.state==='ready')
  $('status').classList.toggle('attention',['multiple','unsupported','unavailable','unsupportedBrowser','blocked'].includes(usb.state))
  $('status').innerHTML='<i></i>'+label
  $('status').setAttribute('aria-label',usb.state==='ready'?title:label)
}
function devicesChanged(next){
  const previous=usb
  if(next.state==='missing'&&previous.state==='missing')return
  usb=next.state==='ready'&&(next.count!==1||typeof next.connection!=='string'||!next.connection)
    ?{...next,state:'unavailable'}:next
  status()
  if(modal.open&&sendTarget&&!sameDevice(sendTarget)){
    dialog('USB-Verbindung geändert',`<p>Es wurde nichts übertragen. Prüfe das angeschlossene Schild und starte die Übertragung erneut.</p>
      ${usbCard()}<div class="actions">${textButton('cancel','Verstanden','primary')}</div>`)
  }else if(modal.open&&$('usbDiagnosis')){
    // Keep the display settings, including any selections not yet applied.
    $('usbDiagnosis').dataset.state=usb.state
    $('usbDiagnosis').innerHTML=usbDetails()
    const review=modal.querySelector('[data-a="review"]')
    if(review)review.disabled=usb.state!=='ready'
  }
}
function setup(){
  applyTheme('system')
  let dots=''
  ;[1,3,5,3,1].forEach((n,x)=>{for(let y=0;y<n;y++)dots+=`<circle cx="${2.5+x*5}" cy="${12.5+5*(y-(n-1)/2)}" r="1.85"/>`})
  $('mark').innerHTML='<svg width="22" height="22" viewBox="0 0 25 25" fill="white">'+dots+'</svg>'
  $('send').innerHTML=ico('send',17)+'Übertragen'
  $('aiButton').innerHTML=ico('spark',17)+'<span>Mit KI gestalten</span>'
  $('recent').innerHTML=ico('history',17)+'<span>Verlauf</span>'
  $('recent').setAttribute('aria-label','Sendeverlauf')
  $('add').innerHTML=ico('plus',17)+'Motiv hinzufügen'
  $('brightnessLabel').innerHTML=ico('sun',17)+'Helligkeit'
  $('playlistTempo').innerHTML=ico('playlist',16)+'Playlist-Tempo'
  $('settings').innerHTML=ico('tune',17)+'Einstellungen'
  for(const name of ['help','expand','prev','next'])$(name).innerHTML=ico(name)
  $('setLibrary').innerHTML=ico('playlist',19)+'Fertige Playlists<b>'+Library.setCount+'</b>'+ico('chevron',14)
  status()
  view();tell('ready');requestAnimationFrame(tick)
  LumaHID.start(devicesChanged).catch(()=>devicesChanged({state:'unavailable'})).then(startupDialogs)
  LumaUpdates.start()
  window.addEventListener('hashchange',offerDemo)
}
function startupDialogs(){
  // A damaged saved draft may already have opened its own recovery dialog.
  if(modal.open)return modal.addEventListener('close',startupDialogs,{once:true})
  if(!usbRestricted())return offerDemo()
  usbNotice()
  modal.addEventListener('close',offerDemo,{once:true})
}
function usbRestricted(){
  return usb.state==='unsupportedBrowser'||usb.state==='blocked'
}
function usbNotice(){
  const [,title,hint]=usbInfo()
  const save=hasDraft?'Klicke unten auf „Kopie sichern“.':'Wähle oben den Projektnamen → „Kopie sichern“.'
  dialog(ico('usb',21)+title,`<div id="usbNotice">
    <p>${html(hint)}</p>
    <p>Hier kannst du gestalten, speichern und GIFs exportieren.</p>
    <div class="switchBrowser"><strong>So nimmst du deinen Entwurf mit</strong>
      <p>${save} Wechsle den Browser und lade die Datei in Luma über den Projektnamen → „Öffnen …“.</p></div>
    <div class="actions">
      ${hasDraft?textButton('save',ico('save',16)+'Kopie sichern'):''}
      ${textButton('cancel','Weiter im Editor','primary')}
    </div></div>`)
  modal.querySelector('.primary').focus({preventScroll:true})
}
function offerDemo(){
  const cat=location.hash==='#katze'
  if((!cat&&location.hash!=='#40c3')||modal.open||sending||location.protocol==='file:')return
  history.replaceState(null,'',location.pathname+location.search)
  dismissMenu()
  if(cat){
    if(!hasDraft)return loadCat()
    return dialog('Unicode-Katze',`<p>Die Katze ${unicodeCat} besteht aus drei Zeichen. Du kannst sie wie normalen Text bearbeiten.</p>
      <p>Laden ersetzt deinen aktuellen Entwurf.</p>`,'catDemo','Beispiel laden')
  }
  dialog('40C3 in Hamburg',`<p>Fünf Motive für 44 × 11 LEDs, vom Hamburg-Gruß bis zur Matepause.</p>
    <p>Laden ersetzt deinen aktuellen Entwurf.</p>`,'congressDemo','Beispiel laden')
}
function loadCat(){
  modal.close()
  if(document.body.classList.contains('big'))act('expand')
  const demo={...LED.project(art),title:'Unicode-Katze',items:[LED.item({text:unicodeCat})]}
  window.lumaEvent('open',JSON.stringify(demo))
}
async function loadCongressDemo(anchor){
  anchor.disabled=true
  try{
    const response=await fetch('./40C3.luma.json')
    if(!response.ok)throw Error()
    const demo=LED.validate(await response.json())
    if(!anchor.isConnected||!modal.open)return
    modal.close()
    if(document.body.classList.contains('big'))act('expand')
    window.lumaEvent('open',JSON.stringify(demo))
  }catch{
    if(anchor.isConnected&&modal.open)dialog('Beispiel nicht verfügbar','<p>Prüfe deine Verbindung und öffne das Beispiel erneut.</p>')
  }
}
function selectLayer(second){
  editingSecond=second
  const m=current()
  effectPage=specialPage(m.effect)
  secondPage=!m.secondEffect?2:LED.isSequence(m.secondEffect)?groupNames.length:specialPage(m.secondEffect)
}
function view(keepLayer=false){
  tab=current().frames.length?'pixel':'text'
  selectLayer(keepLayer&&editingSecond&&tab==='text')
  frame=Math.min(frame,Math.max(0,current().frames.length-1))
  playlist=false; elapsed=0
  playing=needsPlayback(current())
  render()
  if(selected().fallback){playing=true;controls()}
}
function choose(i,all=false){
  index=(i+project.items.length)%project.items.length
  frame=0;groupKey='';view()
  playlist=all
  if(all)playing=true
  controls()
  document.querySelector('.entry.selected')?.scrollIntoView({block:'nearest'})
}
function showLight(light){
  const steps=$('levels')
  if(steps.dataset.advanced!==String(advancedLight)){
    steps.dataset.advanced=advancedLight
    steps.innerHTML=[1,2,3,4].map(n=>{
      const name=advancedLight?n*25+' %':'Stufe '+n
      return `<button data-a="level:${n*25}" aria-label="${name}">${advancedLight?name:n}</button>`
    }).join('')
    $('brightness').hidden=$('lightOptions').hidden=!advancedLight
  }
  const value=advancedLight?project.brightness:light.level
  $('level').textContent=advancedLight?value+' %':'Stufe '+value/25
  steps.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a==='level:'+value))
  if(!advancedLight){
    $('hardwareLevel').textContent=''
    $('brightness').removeAttribute('aria-valuetext')
    $('raster').checked=false
    return
  }
  $('brightness').value=project.brightness
  $('brightness').setAttribute('aria-valuetext',project.brightness+' Prozent, Schild '+light.level+' Prozent'+(light.raster?', mit Pixelraster':''))
  range($('brightness'))
  $('raster').checked=!!project.raster
  $('hardwareLevel').innerHTML='Schild '+light.level+' %'+ico('help',13)
}
function update(){
  data=LED.compile(BadgeLight.output(project,advancedLight))
  lastKey=''
  const {size,light}=data
  showLight(light)
  $('used').textContent=(size/1024).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})+' / 8 KB'
  $('capacity').hidden=size<=8192
  $('capacity').textContent=size>8192?data.issue:''
  $('used').style.color=size>8192?'var(--danger)':''
  $('meter').style.width=Math.min(100,size/8192*100)+'%'
  $('meter').style.background=size>8192?'var(--danger)':''
  $('project').innerHTML='<span>'+html(project.title)+'</span>'+ico('chevron',16)
  $('dims').textContent=project.w+' × '+project.h+' px'
  $('playlistTempo').disabled=!data.plans.some(p=>p.group)
  $('gif').disabled=selected().empty
  if($('drawHint'))$('drawHint').hidden=!selected().empty
  if($('speed'))$('speed').disabled=!selected().group
  $('led').setAttribute('aria-label','LED-Vorschau · '+label(current()))
  $('color').innerHTML=`<i style="background:${LED.colors[project.color]}"></i>`+ico('chevron',13)
  if($('hint')){
    const p=selected()
    if($('secondSpeed')){
      $('speed').disabled=p.firstStatic
      $('firstTempo').textContent=p.fallback&&p.m.effect==='still'&&!p.firstStatic?'Links':effectNames.get(p.m.effect)
    }
    if(editingSecond&&secondPage===groupNames.length){
      for(const b of document.querySelectorAll('.timing button'))b.disabled=p.m.effect==='still'&&!p.fallback
    }
    const scroll=!p.fallback?'':p.m.effect!=='still'&&!p.m.secondEffect
      ? 'Text zu breit. Für Laufschrift mit Effekt wähle „Links“ oder „Rechts“ als zweiten Effekt.'
      : 'Text zu breit. Laufschrift aktiviert.'
    $('hint').textContent=[p.note||scroll,p.missing?'Fehlende Zeichen erscheinen als „?“.':''].filter(Boolean).join(' ')
    $('hint').hidden=!$('hint').textContent
  }
  if($('undo'))$('undo').disabled=!undo.length
  if($('redo'))$('redo').disabled=!redo.length
  rail();controls();Calibration.status(selected())
}
function rail(){
  $('counter').textContent=project.items.length+' / 8'
  $('add').disabled=project.items.length===8
  $('items').innerHTML=project.items.map((m,i)=>{
    const effect=data.plans[i].fallback&&!m.secondEffect?'Links':effectNames.get(m.effect)||'Standbild'
    const solo=soloEffect(m)
    const sub=data.plans[i].empty?'Leer':solo?(m.name?solo:'Nur Effekt'):m.secondEffect?effect+' + '+effectNames.get(m.secondEffect):
      m.frames.length>1?m.frames.length+' Bilder':effect
    return `<div class="entry ${i===index?'selected':''}" data-index="${i}" draggable="true">
      <button class="pick" data-a="select:${i}" aria-pressed="${i===index}">
        <span class="handle"><span>${i+1}</span>${ico('grip',16)}</span>
        <span class="tile">${solo?ico('spark',20):m.frames.length?`<canvas id="tile${i}" width="78" height="78"></canvas>`:ico('text',20)}</span>
        <span class="desc"><strong>${html(label(m))}</strong><small>${sub}</small></span>
      </button>
      ${button('entry:'+i,'more','Motivoptionen · '+(i+1)+' · '+html(label(m)))}</div>`
  }).join('')
  project.items.forEach((m,i)=>{
    const tile=$('tile'+i)
    if(!tile)return
    const ctx=tile.getContext('2d')
    const isHeart=m.name==='Herzfunkeln'
    ctx.fillStyle=isHeart?'#f45079':document.documentElement.dataset.theme==='dark'?'#baaaff':'#6653e4'
    const a=project.w/2
    let wide=false
    for(let n=0;n<m.frames[0].length;n++)if(m.frames[0][n]==='1'&&Math.abs(n%project.w-a)>9)wide=true
    const scale=wide&&!isHeart?1.7:5
    for(let j=0;j<m.frames[0].length;j++)if(m.frames[0][j]==='1')
      ctx.fillRect(39+(j%project.w-a)*scale,39+(Math.floor(j/project.w)-project.h/2)*scale,scale,scale)
  })
}
function layerControls(m){
  if(!editingSecond&&!m.secondEffect)return textButton('layer:2',ico('plus',15)+'Zweiter Effekt','sets addEffect')
  const slot=(i,name)=>`<button class="slot" data-a="layer:${i}" aria-pressed="${editingSecond===(i===2)}"
    aria-label="${i===1?'Erster':'Zweiter'} Effekt · ${name}"><b>${i}</b><span>${name}</span></button>`
  const swap=m.secondEffect&&m.effect!=='still'&&m.effect!==m.secondEffect&&!LED.isSequence(m.secondEffect)
  return `<div id="layers" role="group" aria-label="Effektreihenfolge">
    ${slot(1,effectNames.get(m.effect))}
    ${swap?button('swapEffects','swap','Reihenfolge tauschen','icon',16):ico('right',14)}
    ${slot(2,effectNames.get(m.secondEffect)||'Auswählen')}
    ${button('removeSecond','close',m.secondEffect?'Zweiten Effekt entfernen':'Auswahl abbrechen','icon',15)}
  </div>`
}
function render(barOffsets){
  if(!art||art[0].frames[0].length!==project.w*project.h)art=makeArt(project.w,project.h)
  const tabs=[['text','text','Text'],['pixel','pencil','Pixel-Editor'],['art','grid','Vorlagen']]
  if(current().frames.length)tabs[0]=['text','plus','Neuer Text']
  $('tabs').innerHTML=tabs.map(([k,icon,name])=>`<button data-a="tab:${k}" aria-pressed="${tab===k}" class="tab${tab===k?' active':''}">${ico(icon,17)}${name}</button>`).join('')+
    `<div class="spacer"></div>${tab==='text'?layerControls(current()):tab==='art'?
      `<button id="mix" class="sets" data-a="random" aria-label="Zufallsmix">${ico('shuffle',16)}Zufallsmix</button>`:''}
    <div class="actions"><button id="undo" class="icon" data-a="undo" aria-label="Rückgängig">${ico('undo')}</button><button id="redo" class="icon" data-a="redo" aria-label="Wiederholen">${ico('redo')}</button></div>`
  const m=current()
  Library.detach()
  $('panel').onscroll=null
  document.body.classList.toggle('library',tab==='art')
  if(tab==='art')Library.open()
  else {
    $('panel').innerHTML=tab==='pixel'?pixelPanel(m):textPanel(m)
    $('panel').scrollTop=0
    $('panel').querySelector('[data-a=bold]')?.setAttribute('aria-pressed',m.bold)
    layoutBars($('panel'),barOffsets)
    for(const el of $('panel').querySelectorAll('[data-a^="tool:"]')){
      el.setAttribute('aria-pressed',el.classList.contains('on'))
    }
  }
  for(const slider of document.querySelectorAll('.speed input'))range(slider)
  update();drawFilmstrip()
}
function textPanel(m){
  return `<div class="form"><div><label for="text">Anzeigetext</label>
    <div class="field"><input type="text" id="text" autocomplete="off" placeholder="Dein Text …" maxlength="256" spellcheck="false" value="${html(m.text)}">${button('symbols','smile','Symbol einfügen', 'icon',19)}</div></div>
    <div><label for="font">Schrift</label>${option('font',{classic:'Klassisch',tiny:'Kompakt',tall:'Hoch',slant:'Kursiv'},m.font)}</div>
    <div class="group">${button('bold','bold','Fett','icon'+(m.bold?' on':''))}${button('spacing','gap','Zeichenabstand','icon'+(m.spacing>1?' on':''))}</div></div>
    <div id="hint" role="status" hidden></div>${effects(m)}`
}
function toggle(id,name,checked){
  return `<label class="toggle"><input id="${id}" type="checkbox" ${checked?'checked':''}>${name}</label>`
}
function speedControl(m,second=false){
  const id=second?'secondSpeed':'speed'
  const value=m[id]??m.speed
  const name=effectNames.get(second?m.secondEffect:m.effect)
  const title=twoSpeeds(m)?`<i>${second?2:1}</i>Tempo · <span id="${second?'secondTempo':'firstTempo'}">${name}</span>`:'Tempo'
  return `<div class="speed"><label for="${id}">${title}</label>
    <input id="${id}" type="range" min="1" max="8" value="${value}">
    <b id="${second?'secondRate':'rate'}">${value} / 8</b></div>`
}
// The same two rows are used for text, single frames and the Remix dialog.
// Keep the split stable when the second layer adds the Zeit group.
function effectBars(labels,action,selected){
  const first=action==='effectPage'?-1:0
  const split=Math.ceil((action==='effectPage'?groupNames.length+1:labels.length)/2)
  const buttons=labels.map((label,j)=>
    `<button data-a="${action}:${first+j}" aria-pressed="${first+j===selected}">${html(label)}</button>`)
  return '<div class="effectBars">'+[buttons.slice(0,split),buttons.slice(split)].map((row,i)=>`
    <div class="effectRow">
      <button class="step" aria-label="Reihe ${i+1} nach links" hidden>${ico('chevron',16)}</button>
      <div class="effectTrack" role="group" aria-label="Effektgruppen, Reihe ${i+1}">${row.join('')}</div>
      <button class="step" aria-label="Reihe ${i+1} nach rechts" hidden>${ico('chevron',16)}</button>
    </div>`).join('')+'</div>'
}
function layoutBars(root,offsets=[]){
  root.querySelectorAll('.effectRow').forEach((row,i)=>{
    const [prev,track,next]=row.children
    prev.hidden=next.hidden=true
    if(track.scrollWidth<=track.clientWidth)return
    prev.hidden=next.hidden=false
    const update=()=>{
      prev.disabled=track.scrollLeft<=1
      next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-1
    }
    const step=direction=>{
      track.scrollBy({left:direction*track.clientWidth*.8,
        behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
      // An instant move can reach the edge before the next scroll event.
      update()
    }
    prev.onclick=()=>step(-1)
    next.onclick=()=>step(1)
    track.onscroll=update
    if(offsets[i]!==undefined)track.scrollLeft=offsets[i]
    const on=track.querySelector('[aria-pressed=true]')
    if(on&&(on.offsetLeft<track.scrollLeft||on.offsetLeft+on.offsetWidth>track.scrollLeft+track.clientWidth)){
      track.scrollLeft=on.offsetLeft-(track.clientWidth-on.offsetWidth)/2
    }
    update()
  })
}
function effects(m){
  const second=editingSecond&&!m.frames.length
  const selectedId=second?m.secondEffect:m.effect
  const page=second?secondPage:effectPage
  const categories=['Standard',...groupNames]
  if(second)categories.push('Zeit')
  const tabs=effectBars(categories,'effectPage',page)
  const timing=page===groupNames.length
  const buttons=timing?LED.sequence:page>=0?LED.specials.slice(page*8,page*8+8):LED.effects
  const grid=m.frames.length>1?'':`<div class="effecthead">${tabs}</div>
    <div class="effects${timing?' timing':''}">${buttons.map(([k,name,icon])=>{
      if(second&&k==='still')return textButton('effect:still',ico('close',22)+'Ohne','es')
      const on=k===selectedId||k==='still'&&selectedId==='frames'
      return `<button data-a="effect:${k}" aria-pressed="${on}" class="es${on?' on':''}">${ico(icon,22)}${name}</button>`
    }).join('')}</div>`
  const dual=twoSpeeds(m)
  return grid+`<div class="effectfoot${dual?' dual':''}">
    ${speedControl(m)}${dual?speedControl(m,true):''}
    <div class="divider"></div>${toggle('blink','Blinken',m.blink)}${toggle('border','Laufrahmen',m.border)}</div>`
}
function refreshEffects(){
  const offset=$('panel').scrollTop
  const focus=document.activeElement.matches(':focus-visible')?document.activeElement.dataset.a:null
  render(Array.from($('panel').querySelectorAll('.effectTrack'),row=>row.scrollLeft))
  $('panel').scrollTop=offset
  if(focus)$('editor').querySelector('[data-a="'+focus+'"]')?.focus({preventScroll:true})
}
function playEffects(){
  elapsed=0
  playlist=false
  playing=needsPlayback(current())
  refreshEffects()
  if(selected().fallback){playing=true;controls()}
  store()
}
function pixelPanel(m){
  const t=(k,label)=>button('tool:'+k,k,label,'tool'+(tool===k?' on':''))
  return `<div class="toolbar">${t('pencil','Stift')}${t('rubber','Radierer')}${t('line','Linie')}${t('box','Rechteck')}<span class="divider"></span>
    ${button('invert','invert','Pixel umkehren','tool')}${button('flip','flip','Horizontal spiegeln','tool')}
    ${['left','right','up','down'].map((k,i)=>button('move:'+k,k,'Pixel nach '+['links','rechts','oben','unten'][i]+' verschieben','tool')).join('')}
    <div class="spacer"></div>${m.frames.length>1?textButton('remix',ico('spark',16)+'Remix','secondary purple'):''}${textButton('clear',ico('trash',15)+'Leeren')}</div>
    <div class="pixelhead"><h3>${m.frames.length===1?'Einzelbild':'Einzelbilder <span class="dim"> · '+m.frames.length+'</span>'}</h3>
    ${m.frames.length===1&&!m.frames[0].includes('1')?'<span class="dim" id="drawHint">Zeichne direkt auf den LEDs.</span>':''}
    <div class="actions">${button('framePrev','left','Bild früher abspielen')}${button('frameNext','right','Bild später abspielen')}
    ${button('deleteFrame','trash','Bild löschen')}${button('copyFrame','copy','Bild duplizieren')}${textButton('addFrame',ico('plus',15)+'Bild')}</div></div>
    <div class="timeline">${m.frames.map((_,i)=>`<button data-a="frame:${i}" aria-label="Bild ${i+1}" class="frame ${frame===i?'on':''}"><canvas id="f${i}"></canvas><span>${i+1}</span></button>`).join('')}</div>
    ${effects(m)}`
}
function controls(){
  $('play').disabled=!playlist&&!needsPlayback(current())&&!selected().fallback
  $('play').innerHTML=ico(playing?'pause':'play',17)
  $('play').setAttribute('aria-label',playing?'Pause':'Abspielen')
  $('play').classList.toggle('all',playlist)
  $('playAll').innerHTML=playlist?ico('pause',13)+'Anhalten':ico('play',13)+'Abspielen'
  $('playAll').setAttribute('aria-pressed',playlist)
  $('playAll').setAttribute('aria-label',playlist?'Playlist anhalten':'Playlist abspielen')
  $('next').disabled=$('prev').disabled=project.items.length===1
  led.classList.toggle('draw',tab==='pixel'&&!document.body.classList.contains('big'))
}
function frameControls(){
  const n=current().frames.length
  for(const [key,disabled] of Object.entries({framePrev:frame===0,frameNext:frame===n-1,deleteFrame:n===1,copyFrame:n>=123,addFrame:n>=123})){
    document.querySelector('.pixelhead [data-a="'+key+'"]').disabled=disabled
  }
}
function drawFilmstrip(){
  if(tab!=='pixel') return
  frameControls()
  current().frames.forEach((f,i)=>mini($('f'+i),f))
  document.querySelector('.frame.on')?.scrollIntoView({block:'nearest',inline:'nearest'})
}
function mini(canvas,f,display=project){
  if(!canvas)return
  const w=display.w,h=display.h,step=6
  if(canvas.width!==w*step){canvas.width=w*step;canvas.height=h*step}
  const ctx=canvas.getContext('2d')
  ctx.clearRect(0,0,w*step,h*step)
  ctx.fillStyle=LED.colors[display.color]
  for(let i=0;i<f.length;i++) if(+f[i])ctx.fillRect(i%w*step,Math.floor(i/w)*step,5,5)
}
let sprites={}
function drawLED(bits,canvas=led){
  const w=project.w,h=project.h,step=36
  const key=project.color+':'+data.light.preview+':'+w
  if(sprites.key!==key){
    sprites={key}
    for(const on of [0,1]){
      const c=document.createElement('canvas'),s=step*3
      c.width=c.height=s
      const g=c.getContext('2d'),v=s/2,r=step*.37
      const tint=LED.colors[project.color],power=data.light.preview/100
      if(on){
        const halo=g.createRadialGradient(v,v,0,v,v,step*1.41)
        halo.addColorStop(0,tint+'c0');halo.addColorStop(.32,tint+'61');halo.addColorStop(.62,tint+'21');halo.addColorStop(1,tint+'00')
        g.fillStyle=halo;g.globalAlpha=power;g.fillRect(0,0,s,s)
      }
      const core=g.createRadialGradient(v-r*.18,v-r*.22,0,v,v,r)
      core.addColorStop(0,on?tint:'#303136');core.addColorStop(1,on?tint:'#232529')
      g.globalAlpha=on ? .32*Math.min(1,4*power)+power*.68 : 1;g.fillStyle=core;g.beginPath();g.arc(v,v,r,0,Math.PI*2);g.fill()
      if(on){g.fillStyle='#fff';g.globalAlpha=power*.19;g.beginPath();g.arc(v,v,r*.72,0,Math.PI*2);g.fill()}
      sprites[on]=c
    }
  }
  if(canvas.width!==w*step){canvas.width=w*step;canvas.height=h*step}
  const ctx=canvas.getContext('2d')
  ctx.clearRect(0,0,canvas.width,canvas.height)
  for(let n=0;n<bits.length;n++)ctx.drawImage(sprites[+bits[n]],(n%w-1)*step,(Math.floor(n/w)-1)*step)
}
function tick(time){
  requestAnimationFrame(tick)
  if(time-lastDraw<12)return
  lastDraw=time
  const advancing=playing&&!modal.open&&menu.hidden&&dragIndex<0
  if(advancing)elapsed+=time-(lastTime||time)
  lastTime=time
  if(playlist&&advancing&&elapsed>=selected().duration){
    const remainder=elapsed-selected().duration
    choose(index+1,true)
    elapsed=remainder%selected().duration
  }
  const p=selected()
  if(playing&&tab==='pixel'&&p.frames.length>1&&p.m.frames.length>1){
    const j=Math.floor((elapsed%p.duration)/p.duration*p.frames.length)
    if(j!==frame){
      document.querySelector('.frame.on')?.classList.remove('on')
      frame=j;$('f'+j)?.parentElement.classList.add('on');frameControls()
    }
  }
  const hovering=tab==='art'||modal.open?Library.paint(time):null
  if(advancing||stroke||hovering||!lastKey) {
    let bits=hovering?BadgeLight.mask(hovering,project.w,data.light.keep):(stroke?stroke.pixels:LED.preview(p,elapsed))
    if(!playing&&tab==='pixel'&&!stroke&&elapsed===0)bits=BadgeLight.mask(current().frames[frame],project.w,data.light.keep)
    const key=typeof bits==='string'?bits:bits.join('')
    if(key!==lastKey){drawLED(bits);lastKey=key}
  }
  if(modal.open){Calibration.paint(time);Transfers.paint(time)}
  if(remix&&$('remixPreview'))mini($('remixPreview'),remix.frames[Math.floor(time/1000*Tempo.fps(remix.speed))%remix.frames.length])
}
document.addEventListener('visibilitychange',()=>{lastTime=0})
function popup(anchor,content,right=false){
  menu.innerHTML=content;menu.hidden=false
  menu.anchor=anchor
  anchor.setAttribute('aria-expanded','true')
  anchor.setAttribute('aria-controls','menu')
  const b=anchor.getBoundingClientRect()
  menu.style.left=LED.clamp(right?b.right-menu.offsetWidth:b.left,10,innerWidth-menu.offsetWidth-10)+'px'
  menu.style.top=Math.max(32,(b.bottom+menu.offsetHeight+12>innerHeight?b.top-menu.offsetHeight-5:b.bottom+5))+'px'
}
function dismissMenu(focus=false){
  if(menu.hidden)return
  const anchor=menu.anchor
  menu.hidden=true;menu.anchor=null
  anchor?.setAttribute('aria-expanded','false')
  if(focus)anchor?.focus({preventScroll:true})
}
function navigateMenu(e){
  if(e.key==='Escape'||e.key==='Tab'){
    dismissMenu(true)
    if(e.key==='Escape')e.preventDefault()
    return
  }
  const buttons=Array.from(menu.querySelectorAll('button:not(:disabled)'))
  const index=buttons.indexOf(document.activeElement)
  const rows=menu.querySelector('.symbols')?6:1
  const step={ArrowUp:-rows,ArrowDown:rows,ArrowLeft:-1,ArrowRight:1}[e.key]
  if(!step&&!['Home','End'].includes(e.key))return
  e.preventDefault()
  const n=buttons.length
  const next=e.key==='Home'?0:e.key==='End'?n-1:index<0?(step<0?n-1:0):(index+step+n)%n
  buttons[next]?.focus()
}
function command(key,title,icon,shortcut=''){
  return textButton(key,(icon?ico(icon,16):'')+title+(shortcut?'<small>'+shortcut+'</small>':''),icon==='trash'?'red':'')
}
function symbolMenu(){
  const symbols=[...'♥♡★☆☺☻⚡♪♫✓✕✦←↑→↓◆☀●∞☾♛✿☁✈✚⚑✉☕☂'].map(c=>textButton('symbol:'+c,c,'')).join('')
  // Show the actual LEDs here, even when the OS has no Canadian syllabics font.
  const {pixels,width}=ledText(LED.item({text:unicodeCat}),11)
  let dots=''
  pixels.forEach((on,i)=>{
    if(on)dots+=`<rect x="${i%width}" y="${Math.floor(i/width)}" width="1" height="1"/>`
  })
  const icon=`<svg aria-hidden="true" width="${width*2}" height="22" viewBox="0 0 ${width} 11" fill="currentColor">${dots}</svg>`
  return '<h3>Symbol einfügen</h3><div class="symbols">'+symbols+'</div><hr>'+
    textButton('symbol:'+unicodeCat,'Unicode-Katze<span class="spacer"></span>'+icon,'')
}
function dialog(title,content,action='',confirm='OK',css='primary'){
  sendTarget=null
  modal.innerHTML='<h1 id="dialogTitle">'+title+'</h1>'+content+(action?
    `<div class="actions">${textButton('cancel','Abbrechen','plain')}${textButton(action,confirm,css)}</div>`:button('cancel','close','Schließen','icon close'))
  if(!modal.open)modal.showModal()
  else modal.querySelector('[data-a="cancel"]')?.focus({preventScroll:true})
  modal.scrollTop=0
  modal.querySelector('input[type=text]')?.select()
}
function aiGuide(){
  dialog(ico('spark',21)+'Mit KI gestalten',`<div id="aiGuide">
    <p>Hänge die Anleitung in einem KI-Chat an. Sie erklärt das Dateiformat für <strong>${project.w} × ${project.h} LEDs</strong>. Dein Entwurf bleibt im Browser.</p>
    <h3>Beispiel für den Chat</h3>
    <p class="prompt">Zeige zuerst MIKA mit einer Welle. Lass danach eine kleine Rakete durch einen Sternenhimmel fliegen. Gib mir das Projekt als .luma.json.</p>
    <p>Sichere deinen Entwurf bei Bedarf mit „Kopie sichern“. Lade die fertige Datei über <strong>Projektname → Öffnen</strong>.</p>
    <p id="guideError" class="message red" role="alert" hidden></p>
    <div class="actions">${textButton('downloadGuide',ico('save',16)+'Anleitung laden (.txt)','primary')}</div>
  </div>`)
}
async function downloadGuide(anchor){
  anchor.disabled=true
  $('guideError').hidden=true
  try{
    const response=await fetch('./Luma-LLM.txt')
    if(!response.ok)throw Error()
    const guide=await response.text()
    if(!guide.startsWith('Luma Web'))throw Error()
    if(!anchor.isConnected||!modal.open)return
    const size=`In Luma sind ${project.w} × ${project.h} LEDs eingestellt. Verwende w=${project.w} und h=${project.h}, sofern im Chat keine andere Größe gewünscht ist.\n\n`
    tell('guide',{text:size+guide})
  }catch{
    if(!anchor.isConnected||!modal.open)return
    $('guideError').textContent='Die Anleitung konnte nicht geladen werden. Öffne Luma online oder über den lokalen Starter und versuche es erneut.'
    $('guideError').hidden=false
  }finally{anchor.disabled=false}
}
function help(){
  const keys=[
    ['Projekt öffnen',shortcuts.open],['Kopie sichern',shortcuts.save],
    ['Rückgängig',shortcuts.undo],['Wiederholen',shortcuts.redo],
    ['Motiv abspielen oder pausieren','Leertaste'],['Vorschau schließen','Esc'],
    ['Übertragung prüfen',shortcuts.send]
  ]
  dialog('Luma verwenden',`<div id="guide">
    <h3>Dein erstes Motiv</h3>
    <p>Ersetze den Anzeigetext durch deinen Namen und wähle einen Effekt. Lange Texte laufen automatisch über das Schild.</p>
    <p>Du möchtest nur den Jet sehen? Lass das Textfeld leer und wähle „Technik“ → „Überflug“. Effekte wie „Welle“ brauchen Text oder gezeichnete Pixel.</p>
    <p>Füge Unicode-Zeichen direkt ein oder wähle die Unicode-Katze im Smiley-Menü. Für zusätzliche Zeichen nutzt Luma die Schriften auf deinem Gerät. Prüfe die Vorschau, besonders bei Emojis.</p>
    <h3>Zeichnen und animieren</h3>
    <p>Wähle „Motiv hinzufügen“ und dann „Pixelmotiv“. Zeichne auf den LEDs. Ein Rechtsklick löscht Pixel. Dupliziere das Bild und verändere die Kopie für den nächsten Schritt.</p>
    <h3>Playlist übertragen</h3>
    <p>Ziehe die Motive in die gewünschte Reihenfolge. Prüfe mit „Abspielen“ die ganze Playlist. Klicke in Chrome oder Edge auf „USB verbinden“. Wähle dein Schild im Browser und stelle die Displaygröße ein.</p>
    <p>„Übertragen“ zeigt zuerst eine Übersicht. Erst deine Bestätigung ersetzt alle Motive auf dem Schild. Lass das Kabel bis zur Erfolgsmeldung angeschlossen.</p>
    <h3>Projekte sichern</h3>
    <p>Der Entwurf bleibt in diesem Browser. Zum Archivieren oder Übertragen auf andere Geräte wähle oben den Projektnamen und „Kopie sichern“. Über „Öffnen“ lädst du die Projektdatei wieder.</p>
    <h3>Kurzbefehle</h3>
    <div class="shortcuts">${keys.map(([name,key])=>`<div>${name}<kbd>${key}</kbd></div>`).join('')}</div>
    <p class="about">Luma ${html($('version').textContent)} · © 2026 GhostHanger · Ohne Gewähr<br>
      <a href="https://github.com/GhostHanger/LUMA" target="_blank" rel="noopener noreferrer">Quellcode auf GitHub</a> ·
      <a href="https://github.com/GhostHanger/LUMA/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">GNU GPLv3</a>
    </p>
    </div>`)
}
function sizeField(){
  return `<div class="row"><label for="panelSize">Displaygröße</label>${option('panelSize',{44:'44 × 11 LEDs',48:'48 × 12 LEDs'},project.w)}</div>
    <p class="message red" id="sizeNote" role="status" hidden>Beim Verkleinern entfallen Randpixel.</p>`
}
function settings(){
  dialog('Einstellungen',`
    <div class="row"><label for="appearance">Erscheinungsbild</label>${option('appearance',{system:'Wie das System',light:'Hell',dark:'Dunkel'},appearance)}</div>
    <div class="row"><label for="tint">Vorschaufarbe</label>${option('tint',Object.fromEntries(Object.keys(LED.colors).map(n=>[n,n])),project.color)}</div>
    ${sizeField()}
    <label class="lightSetting" for="advancedLight">
      <span>Prozentregler und Pixelraster</span>
      <span class="toggle"><input id="advancedLight" type="checkbox" ${advancedLight?'checked':''}></span>
    </label>`,'apply','Übernehmen')
}
function connectBadge(){
  if(usbRestricted())return usbNotice()
  dialog(usb.state==='ready'?'USB-Schild':'Schild verbinden',`${usbCard()}${sizeField()}`,'review','Playlist prüfen')
  modal.querySelector('[data-a="review"]').disabled=usb.state!=='ready'
}
function changeDisplay(next,color){
  if(project.w===next&&project.color===color)return
  checkpoint()
  if(project.w!==next)for(const m of project.items)m.frames=m.frames.map(f=>LED.resize(f,project.w,next))
  project.w=next;project.h=next/4;project.color=color
  render();store()
}
function lightInfo(){
  const {level,raster}=data.light
  const mode=raster?'Pixelraster aktiv':level!==project.brightness?'Auf die nächste Stufe gerundet':'Direkte Schildstufe'
  dialog('Helligkeit am Schild',`<p>Der Regler steuert die Vorschau und den GIF-Export in 1-%-Schritten. Das Schild bietet vier Stufen für die ganze Playlist.</p>
    <div class="lightSummary"><strong>${project.brightness} % gewählt · ${level} % am Schild</strong><br>${mode}</div>
    <h3>Ohne Raster</h3><div class="message">Luma wählt die nächstgelegene Stufe. Alle Pixel bleiben erhalten. Für kleine Schrift ist das die beste Wahl.</div>
    <h3>Mit Raster</h3><div class="message">Bei Zwischenwerten nutzt Luma die nächsthöhere Stufe und lässt einzelne LEDs aus. Die Vorschau zeigt das Muster. Feine Linien können Lücken bekommen. Der Laufrahmen leuchtet mit der Schildstufe.</div>
    <p class="message">Die vier Prozenttasten wählen die Stufen ohne Pixelverlust. Deine Originalbilder bleiben immer erhalten.</p>`)
}
function openRemix(){
  dialog('Animation kombinieren',`<p class="mixName">${html(label(current()))}</p>
    <canvas id="remixPreview"></canvas>
    ${effectBars(FX.groups.map(([name])=>name),'mixPage',0)}
    <div class="mixChoices"></div>
    <p class="message" id="remixInfo"></p>`,'saveRemix','Übernehmen')
  layoutBars(modal)
  remixPage(0)
}
function remixPage(i){
  const choices=[...FX.groups[i][1],...LED.sequence]
  modal.querySelectorAll('.effectTrack button').forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
  modal.querySelector('.mixChoices').innerHTML=choices.map(([id,name,icon])=>textButton('mix:'+id,ico(icon,17)+name,'es')).join('')
  changeRemix(choices[0][0])
}
function changeRemix(id){
  const src=current().frames
  const frames=LED.remix(src.map(f=>Uint8Array.from(f,Number)),project.w,project.h,id).map(f=>f.join(''))
  remix={frames,speed:current().speed}
  const tooBig=64+project.h*(data.plans.reduce((sum,p)=>sum+p.tiles,0)+6*(frames.length-src.length))>8192
  const noChange=src.length===frames.length&&src.every((f,i)=>frames[i]===f)
  const issue=tooBig?'Zu wenig freier Speicher.':noChange?'Kein Unterschied bei diesem Motiv.':
    !frames.some(f=>f.includes('1'))?'Der Effekt ergibt nur leere Bilder.':''
  $('remixInfo').textContent=issue||frames.length+' Bilder'
  modal.querySelector('[data-a=saveRemix]').disabled=!!issue
  modal.querySelectorAll('.es').forEach(button=>button.classList.toggle('on',button.dataset.a==='mix:'+id))
}
function isPlaceholder(m){
  const blank=LED.item()
  return Object.keys(m).every(key=>key==='frames'?!m.frames.length:m[key]===blank[key])
}
function add(m){
  if(project.items.length>=8)return toast('Alle acht Plätze sind belegt. Entferne zuerst ein Motiv.')
  checkpoint()
  // A new project starts with a single placeholder. It must not block sending a template.
  if(project.items.length===1&&isPlaceholder(current()))project.items[0]=m
  else project.items.push(m)
  choose(project.items.length-1);store()
  if(!m.frames.length)$('text').focus()
}
function reorder(from,to){
  if(to<0||to>=project.items.length||from===to||from<0)return
  checkpoint()
  const keep=current()
  project.items.splice(to,0,project.items.splice(from,1)[0])
  choose(project.items.indexOf(keep));store()
}
function projectChanged(){
  dialog('Entwurf geändert','<p>Es wurde nichts übertragen. Prüfe die neue Playlist, bevor du sie überträgst.</p>')
}
function startSend(){
  if(LumaFiles.loading)return toast('Das Projekt wird noch geöffnet. Prüfe danach die Playlist.')
  if(usb.state!=='ready')return connectBadge()
  if(data.issue){
    const empty=data.plans.findIndex(p=>p.empty)
    if(data.size<=8192&&empty!==-1)return dialog('Leeres Motiv',`<p>${html(data.issue)}</p>`,'editEmpty:'+empty,'Motiv bearbeiten')
    return dialog('Playlist prüfen','<p>'+html(data.issue)+'</p>')
  }
  const n=project.items.length
  const {level,raster}=data.light
  const brightness=advancedLight?'Schild '+level+' %':'Helligkeit · Stufe '+level/25
  const note=!advancedLight?'':raster?'Pixelraster für ca. '+project.brightness+' % aktiv. Einzelne LEDs bleiben aus.<br>':
    project.brightness!==level?'Vorschau '+project.brightness+' %, für das Schild gerundet.<br>':''
  const details=data.plans.map((p,i)=>{
    const m=p.m
    const content=soloEffect(m)||(!m.frames.length&&m.text.trim()?m.text:'')
    const name=m.name&&content&&m.name!==content?m.name+' · '+content:label(m)
    return `<div class="row transferItem"><span>${i+1} · <bdi>${html(name)}</bdi>${p.missing?' <strong class="red">Fehlende Zeichen werden zu „?“</strong>':''}</span><small>${p.frames.length>1?p.frames.length+' Bilder':p.mode===0?'Laufschrift links':p.mode===1?'Laufschrift rechts':effectNames.get(p.m.effect)||'Standbild'}</small></div>`
  }).join('')
  dialog('Auf das Schild übertragen?',`<div class="usbTarget">${ico('usb',16)}<bdi>${html(usb.model)}</bdi> · USB verbunden</div>
    <p>Die Playlist ersetzt alle Motive auf dem Schild. Luma kann die bisherigen Motive nicht auslesen.</p>${details}
    <p class="message">${project.w} × ${project.h} LEDs · ${brightness} · ca. ${Math.ceil(data.size/640)} s<br>${note}<span id="recordStatus"></span></p>`,'confirmSend',n===1?'1 Motiv übertragen':n+' Motive übertragen')
  sendTarget={...usb,draft:JSON.stringify(project),advancedLight,remember:Transfers.enabled}
  updateRecordStatus()
}
function updateRecordStatus(){
  if(!sendTarget||!$('recordStatus'))return
  // A second tab may opt out while the confirmation is on screen.
  sendTarget.remember &&= Transfers.enabled
  $('recordStatus').textContent=sendTarget.remember?'Wird im lokalen Verlauf gespeichert.':'Ohne Eintrag im Verlauf.'
}
function beginSend(){
  if(sending||!modal.open||!sendTarget)return
  if(!sameDevice(sendTarget)){modal.close();return toast('Prüfe die USB-Verbindung.')}
  if(LumaFiles.loading||sendTarget.draft!==JSON.stringify(project)||sendTarget.advancedLight!==advancedLight)return projectChanged()
  const {connection,remember}=sendTarget
  sendTarget=null
  const output=BadgeLight.output(project,advancedLight)
  const record=LED.compile(output)
  if(record.issue){modal.close();return toast(record.issue)}
  sending=true
  modal.innerHTML='<h1 id="dialogTitle">Übertragung läuft …</h1><p>Lass diesen Tab geöffnet und das Kabel angeschlossen.</p><div class="track"><div id="progress" style="height:100%;width:0;background:var(--accent)"></div></div><div id="percent" class="dim" role="status">0 %</div>'
  transfer({connection,remember,bytes:btoa(String.fromCharCode(...record.bytes)),width:project.w,project:JSON.stringify(output)})
}
function frameAction(key,arg){
  const m=current()
  if(!m.frames.length)return
  if(key==='frame'){
    frame=arg;playing=playlist=false;elapsed=0;lastKey=''
    controls()
    document.querySelector('.frame.on')?.classList.remove('on')
    $('f'+frame).parentElement.classList.add('on');frameControls()
    return
  }
  if(key==='deleteFrame'&&m.frames.length===1)return toast('Nutze „Leeren“, um das letzte Bild zu löschen.')
  if(['addFrame','copyFrame'].includes(key)&&m.frames.length>=123)return toast('Maximal 123 Einzelbilder.')
  if(key==='framePrev'&&frame===0||key==='frameNext'&&frame===m.frames.length-1)return
  checkpoint();playing=playlist=false;elapsed=0
  let f=m.frames[frame]
  switch(key){
    case 'clear':m.frames[frame]=LED.blank(project.w,project.h);break
    case 'invert':m.frames[frame]=Array.from(f,b=>b==='1'?'0':'1').join('');break
    case 'flip':m.frames[frame]=Array.from(f,(_,i)=>f[i+project.w-1-2*(i%project.w)]).join('');break
    case 'move':{
      const [x,y]=({left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]})[arg]
      m.frames[frame]=LED.slice(f,project.w,project.w,project.h,x,y).join('')
      break
    }
    case 'frameNext':case 'framePrev':{
      const j=frame+(key==='frameNext'?1:-1)
      m.frames[frame]=m.frames[j];m.frames[j]=f;frame=j;break
    }
    case 'deleteFrame':m.frames.splice(frame,1);frame=Math.min(m.frames.length-1,frame);break
    case 'copyFrame':case 'addFrame':
      m.frames.splice(frame+1,0,key==='copyFrame'?f:LED.blank(project.w,project.h))
      frame++;m.effect='frames';break
  }
  render();store()
}
function act(value,anchor){
  const [key,arg]=value.split(':'),i=Number(arg)
  const m=current()
  if(sending||stroke)return
  if(!['play','playAll','prev','next','frame'].includes(key))groupKey=''
  switch(key){
    case 'changelog':return LumaUpdates.changes()
    case 'updateLater':return LumaUpdates.later()
    case 'showUpdate':return LumaUpdates.show()
    case 'updateNow':return LumaUpdates.apply()
    case 'updateWithCopy':return LumaUpdates.withCopy()
    case 'theme':
      applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark')
      return savePreferences()
    case 'lightInfo':return advancedLight&&lightInfo()
    case 'level':
      if(![25,50,75,100].includes(i)||project.brightness===i)return
      checkpoint()
      project.brightness=i
      if(!advancedLight)delete project.raster
      update();return store()
    case 'category':return Library.category(arg)
    case 'history':return Transfers.open()
    case 'congressDemo':return loadCongressDemo(anchor)
    case 'catDemo':return loadCat()
    case 'logSelect':return Transfers.select(i)
    case 'logLoad':return Transfers.restore()
    case 'clearHistory':return dialog('Sendeverlauf leeren?', '<p>Alle Einträge im Verlauf dieses Browsers werden dauerhaft gelöscht. Dein Entwurf und das Schild bleiben unverändert.</p>', 'clearLog','Verlauf leeren','danger')
    case 'clearLog':modal.close();return tell('clearLog')
    case 'sets':return Library.openSets()
    case 'prevSet':case 'nextSet':return Library.stepSet(key==='nextSet'?1:-1)
    case 'random':return Library.openMix()
    case 'shuffle':return Library.shuffle()
    case 'pin':return Library.pin(i,anchor)
    case 'loadSet':return Library.loadSet()
    case 'fav':return Library.toggle(i,anchor)
    case 'clearSearch':return Library.clearSearch()
    case 'sync':return Calibration.open()
    case 'playlistTempo':return PlaylistTempo.open()
    case 'applyTempo':return PlaylistTempo.apply()
    case 'tap':return Calibration.tap()
    case 'resetSync':return Calibration.reset()
    case 'saveSync':return Calibration.save()
    case 'remix':return openRemix()
    case 'mixPage':return remixPage(i)
    case 'mix':return changeRemix(arg)
    case 'saveRemix':
      checkpoint()
      m.frames=remix.frames;m.effect='frames'
      frame=0;modal.close();view();return store()
    case 'undo':return restore(undo,redo)
    case 'redo':return restore(redo,undo)
    case 'play':
      if($('play').disabled)return
      if(!playing&&tab==='pixel'&&m.frames.length>1)elapsed=frame*selected().duration/m.frames.length
      playing=!playing;playlist=false;return controls()
    case 'playAll':
      if(playlist){playing=playlist=false;return controls()}
      return choose(0,true)
    case 'prev':case 'next':return choose(index+(key==='next'?1:-1),playlist)
    case 'expand':{
      const big=document.body.classList.toggle('big')
      for(const el of document.querySelectorAll('aside,header,#editor'))el.inert=big
      $('expand').setAttribute('aria-expanded',big)
      $('expand').innerHTML=ico(big?'shrink':'expand')
      $('expand').setAttribute('aria-label',big?'Vorschau verkleinern':'Große Vorschau')
      $('expand').focus({preventScroll:true})
      return controls()
    }
    case 'project':return popup(anchor,command('rename','Umbenennen','pencil')+'<hr>'+command('new','Neues Projekt','new')+command('open','Öffnen …','folder',shortcuts.open)+command('save','Kopie sichern …','save',shortcuts.save)+
      command('gif','Motiv als GIF …','film')+command('history','Sendeverlauf','history')+'<hr>'+command('aiGuide','Mit KI gestalten …','spark'))
    case 'aiGuide':return aiGuide()
    case 'downloadGuide':return downloadGuide(anchor)
    case 'gif':{
      const display=tab==='art'?Library.inspected():null
      const p=display?LED.plan(LED.fromArt(display),project.w,project.h,data.light):selected()
      if(p.empty)return toast('Wähle ein Motiv mit sichtbaren Pixeln.')
      return tell('gif',{title:LumaUnicode.truncate(label(p.m),60),...LED.gif(p,project.color,data.light.preview)})
    }
    case 'new':return dialog('Neues Projekt beginnen?', '<p>Dein aktueller Entwurf wird ersetzt.</p>','newYes','Neu erstellen')
    case 'newYes':
      modal.close();checkpoint()
      project={...project,title:'Neues Projekt',items:[LED.item()]};choose(0);store();return $('text').focus()
    case 'save':return tell('save',{title:project.title,text:JSON.stringify(project)})
    case 'open':return tell('open')
    case 'rename':case 'name':{
      const name=key==='name'?LumaUnicode.truncate(label(project.items[i]),60):project.title
      return dialog(key==='name'?'Motiv umbenennen':'Projekt umbenennen',`<p><input id="name" aria-label="Name" type="text" maxlength="60" value="${html(name)}"></p>`,'renamed:'+(key==='name'?i:'p'),'Übernehmen')
    }
    case 'renamed':
      if(!$('name').value.trim())return $('name').focus()
      checkpoint()
      if(arg==='p')project.title=$('name').value.trim()
      else project.items[i].name=$('name').value.trim()
      modal.close();update();return store()
    case 'entry':return popup(anchor,command('name:'+i,'Umbenennen','pencil')+command('duplicate:'+i,'Duplizieren','copy')+
      (i>0?command('earlier:'+i,'Früher abspielen',matchMedia('(max-width:760px)').matches?'left':'up'):'')+(i<project.items.length-1?command('later:'+i,'Später abspielen',matchMedia('(max-width:760px)').matches?'right':'down'):'')+
      '<hr>'+command('remove:'+i,'Entfernen','trash'),true)
    case 'duplicate':return add(structuredClone(project.items[i]))
    case 'earlier':case 'later':return reorder(i,i+(key==='earlier'?-1:1))
    case 'remove':
      checkpoint();project.items.splice(i,1)
      if(!project.items.length)project.items.push(LED.item())
      choose(Math.min(index-(i<index?1:0),project.items.length-1));return store()
    case 'select':return choose(i)
    case 'add':return popup(anchor,command('newText','Text','text')+command('blank','Pixelmotiv','pencil')+command('tab:art','Vorlagen','grid'))
    case 'newText':return add(LED.item())
    case 'blank':return add(LED.item({frames:[LED.blank(project.w,project.h)],effect:'frames',speed:7}))
    case 'tab':
      if(!['pixel','text','art'].includes(arg))return
      if(tab===arg&&!playlist)return
      playlist=false;controls()
      if(arg==='pixel'&&!m.frames.length){
        if(!m.text.trim()&&!m.secondEffect){
          checkpoint();m.frames=[LED.blank(project.w,project.h)]
          if(m.effect==='still')m.effect='frames'
          view();return store()
        }
        if(!m.text.trim())return dialog('Effekte in Pixel umwandeln?','<p>Danach kannst du die Einzelbilder bearbeiten. Die beiden Effekte werden fest in die Bilder übernommen.</p>','convert','Umwandeln')
        const note=selected().sw>project.w?' Der lange Text wird auf die ersten '+project.w+' Spalten gekürzt.':''
        return dialog('Text in Pixel umwandeln?',`<p>Der Schriftzug lässt sich danach nur noch als Bild bearbeiten.${note}</p>`,'convert','Umwandeln')
      }
      if(arg==='text'&&m.frames.length)return add(LED.item())
      tab=arg;playlist=false;return render()
    case 'convert':{
      checkpoint()
      const p=LED.plan(m,project.w,project.h)
      m.frames=p.frames.map(f=>LED.slice(f,p.sw,project.w,project.h,0).join(''))
      m.name=LumaUnicode.truncate(label(m),60);m.text='';m.effect='frames';m.speed=p.outputSpeed
      delete m.secondEffect
      delete m.secondSpeed
      modal.close();frame=0;view();playing=false;controls();return store()
    }
    case 'tool':
      tool=arg
      for(const el of document.querySelectorAll('[data-a^="tool:"]')){
        el.classList.toggle('on',el.dataset.a===value)
        el.setAttribute('aria-pressed',el.dataset.a===value)
      }
      return
    case 'art':return add(LED.fromArt(art[i]))
    case 'layer':
      selectLayer(i===2)
      return refreshEffects()
    case 'swapEffects':
      if(!m.secondEffect||m.effect==='still'||LED.isSequence(m.secondEffect))return
      checkpoint()
      ;[m.effect,m.secondEffect]=[m.secondEffect,m.effect]
      if(m.secondSpeed!==undefined)[m.speed,m.secondSpeed]=[m.secondSpeed,m.speed]
      selectLayer(editingSecond)
      return playEffects()
    case 'removeSecond':
      selectLayer(false)
      if(!m.secondEffect)return refreshEffects()
      checkpoint()
      delete m.secondEffect
      delete m.secondSpeed
      return playEffects()
    case 'effectPage':
      if(editingSecond)secondPage=i
      else effectPage=i
      return refreshEffects()
    case 'effect':
      if(editingSecond&&arg==='still')return act('removeSecond')
      checkpoint()
      if(editingSecond){
        if(!m.secondEffect&&m.effect==='still'&&!selected().fallback&&m.speed<6)m.speed=7
        m.secondEffect=arg
        if(LED.isSequence(arg))delete m.secondSpeed
        else m.secondSpeed??=m.speed
      }else{
        m.effect=arg
        if(!m.secondEffect&&isCustom(m)&&m.speed<6)m.speed=7
      }
      return playEffects()
    case 'bold':checkpoint();m.bold=!m.bold;view(true);return store()
    case 'spacing':return popup(anchor,'<h3>Zeichenabstand</h3>'+[1,2,3,4].map(x=>command('space:'+x,x+' Pixel',x===m.spacing?'check':'gap')).join(''),true)
    case 'space':checkpoint();m.spacing=i;view(true);return store()
    case 'symbols':return popup(anchor,symbolMenu(),true)
    case 'symbol':{
      const input=$('text')
      const limitHint='Dafür ist zu wenig Platz. Kürze zuerst den Text.'
      const available=input.maxLength-input.value.length+(input.selectionEnd-input.selectionStart)
      if(arg.length>available){
        input.focus()
        return toast(limitHint)
      }
      if($('toast').textContent===limitHint)$('toast').hidden=true
      input.setRangeText(arg,input.selectionStart,input.selectionEnd,'end')
      input.dispatchEvent(new Event('input',{bubbles:true}));return input.focus()
    }
    case 'color':return popup(anchor,'<h3>Vorschaufarbe</h3>'+Object.entries(LED.colors).map(([name,c])=>textButton('tint:'+name,`<i class="swatch" style="background:${c}"></i>${name}${name===project.color?ico('check',15):''}`,'')).join(''))
    case 'tint':checkpoint();project.color=arg;update();drawFilmstrip()
      if(tab==='art')document.querySelectorAll('.art canvas').forEach(c=>delete c.dataset.j)
      return store()
    case 'usb':return connectBadge()
    case 'chooseBadge':return requestBadge(anchor)
    case 'settings':return settings()
    case 'help':return help()
    case 'review':
      if(usb.state!=='ready')return
      changeDisplay(+$('panelSize').value,project.color)
      return startSend()
    case 'editEmpty':
      modal.close()
      if(document.body.classList.contains('big'))act('expand')
      choose(i)
      return $('text')?.focus()
    case 'apply':{
      const next={appearance:$('appearance').value,advancedLight:$('advancedLight').checked}
      const width=+$('panelSize').value,color=$('tint').value
      if(appearance!==next.appearance||advancedLight!==next.advancedLight){
        if(!savePreferences(next))return
        advancedLight=next.advancedLight
        applyTheme(next.appearance)
        update()
      }
      changeDisplay(width,color)
      return modal.close()
    }
    case 'send':return startSend()
    case 'confirmSend':return beginSend()
    case 'cancel':return modal.close()
    default:return frameAction(key,key==='frame'?i:arg)
  }
}
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-a]')
  const close=menu.anchor===target&&!menu.hidden
  dismissMenu(menu.contains(target)&&e.detail===0)
  if(!target||close)return
  act(target.dataset.a,target)
  if(!menu.hidden&&e.detail===0)menu.querySelector('button')?.focus()
})
window.addEventListener('resize',()=>{
  dismissMenu()
  layoutBars($('panel'))
  if(modal.open)layoutBars(modal)
})
document.addEventListener('focusin',e=>{
  if(playlist&&e.target.matches('#text,#font,#speed,#secondSpeed,#blink,#border')){
    playlist=false;playing=false;controls()
  }
})
modal.addEventListener('cancel',e=>{if(sending)e.preventDefault()})
modal.addEventListener('close',()=>{remix=null;lastTime=0})
document.addEventListener('input',e=>{
  const el=e.target,k=el.id,m=current()
  if(k==='panelSize'){
    const next=+el.value
    const crop=next<project.w&&project.items.some(m=>
      m.frames.some(f=>LED.resize(LED.resize(f,project.w,next),next,project.w)!==f))
    const review=modal.querySelector('[data-a="review"]')
    if(review)review.textContent=+el.value===project.w?'Playlist prüfen':'Größe übernehmen und prüfen'
    $('sizeNote').hidden=!crop
    return
  }
  if(k==='name'){
    modal.querySelector('.primary').disabled=!el.value.trim()
    return
  }
  if(!advancedLight&&(k==='brightness'||k==='raster'))return
  if(k==='raster'){
    checkpoint()
    if(el.checked)project.raster=true
    else delete project.raster
    update();return store()
  }
  const tempo=k==='speed'||k==='secondSpeed'
  if(!tempo&&!['text','font','blink','border','brightness'].includes(k))return
  checkpoint(tempo||k==='text'||k==='brightness'?k:'')
  if(k==='brightness')project.brightness=+el.value
  else{
    playlist=false
    const previous=selected()
    if(tempo){
      // Older two-effect projects only stored one speed. Preserve the other
      // layer's original setting on the first independent adjustment.
      if(k==='speed'&&twoSpeeds(m))m.secondSpeed??=m.speed
      m[k]=+el.value
      range(el)
      $(k==='speed'?'rate':'secondRate').textContent=m[k]+' / 8'
    }else m[k]=el.type==='checkbox'?el.checked:el.value
    const next=LED.plan(m,project.w,project.h)
    const fallback=next.fallback
    if(tempo){
      // Keep the other movement in place while dragging, even if the new
      // combination repeats it a different number of times per badge loop.
      const other=k==='speed'?1:0
      const period=p=>p.duration*(p.active?.[other]??p.frames.length)/p.frames.length/p.cycles[other]
      const progress=(elapsed%previous.duration)/period(previous)
      elapsed=(progress*period(next))%next.duration
    }
    playing=needsPlayback(m)||fallback
    if(k==='text'||k==='font'){
      elapsed=next.mode<2?next.duration*(next.mode===0?project.w:Math.ceil(next.sw/8)*8)/(project.w+Math.ceil(next.sw/8)*8):0
    }
  }
  update();store()
})
document.addEventListener('keydown',e=>{
  if(e.isComposing)return
  const input=e.target.matches('input[type=text],input[type=checkbox],select')
  if(modal.open){
    if($('usbNotice')&&hasDraft&&(e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='s'){
      e.preventDefault()
      if(!e.repeat)act('save')
      return
    }
    if(e.key===' '&&$('syncPreview')&&!input&&!e.target.matches('button:focus-visible')){
      e.preventDefault()
      if(!e.repeat)Calibration.tap()
    }
    if(e.key==='Enter'&&e.target.id==='name'){
      e.preventDefault()
      modal.querySelector('.primary').click()
    }
    return
  }
  if(!menu.hidden)return navigateMenu(e)
  if(e.key==='Escape'){
    if(document.body.classList.contains('big'))act('expand')
    return
  }
  if((e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey){
    const action={s:'save',o:'open',enter:'send'}[e.key.toLowerCase()]
    if(action){
      e.preventDefault()
      if(!e.repeat)window.lumaEvent('command',action)
      return
    }
  }
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
    if(e.target.id==='search')return
    e.preventDefault();return act(e.shiftKey?'redo':'undo')
  }
  if(input)return
  if(e.target.classList.contains('pick')&&['Enter',' '].includes(e.key)){
    e.preventDefault()
    if(!e.repeat){
      e.target.click()
      document.querySelector('.entry.selected .pick')?.focus()
    }
    return
  }
  if(e.key===' '&&!e.target.matches('button:focus-visible')){
    e.preventDefault()
    if(!e.repeat)act('play')
  }
})
$('items').addEventListener('dragstart',e=>{
  dragIndex=+e.target.closest('.entry').dataset.index
  e.dataTransfer.effectAllowed='move'
  e.dataTransfer.setData('text/plain',String(dragIndex))
})
$('items').addEventListener('dragover',e=>{
  if(dragIndex<0)return
  e.preventDefault()
  document.querySelectorAll('.entry.over').forEach(el=>el.classList.remove('over'))
  e.target.closest('.entry')?.classList.add('over')
})
$('items').addEventListener('dragend',()=>{
  dragIndex=-1;document.querySelectorAll('.entry.over').forEach(el=>el.classList.remove('over'))
})
$('items').addEventListener('drop',e=>{
  const target=e.target.closest('.entry')
  e.preventDefault()
  if(target&&dragIndex>=0)reorder(dragIndex,+target.dataset.index)
  dragIndex=-1;document.querySelectorAll('.entry.over').forEach(el=>el.classList.remove('over'))
})
function point(e){
  const r=led.getBoundingClientRect()
  return [LED.clamp(Math.floor((e.clientX-r.left)*project.w/r.width),0,project.w-1),LED.clamp(Math.floor((e.clientY-r.top)*project.h/r.height),0,project.h-1)]
}
function paint(e){
  const [x,y]=point(e)
  const [a,b]=stroke.prev, dx=x-a,dy=y-b
  if(tool==='line'||tool==='box')stroke.pixels=[...stroke.start]
  const set=(u,v)=>{stroke.pixels[v*project.w+u]=stroke.ink}
  if(tool==='box'){
    for(let i=Math.min(x,a);i<=Math.max(x,a);i++){set(i,b);set(i,y)}
    for(let i=Math.min(y,b);i<=Math.max(y,b);i++){set(x,i);set(a,i)}
  }else{
    const n=Math.max(Math.abs(dx),Math.abs(dy),1)
    for(let j=0;j<=n;j++)set(Math.round(a+dx*j/n),Math.round(b+dy*j/n))
    if(tool!=='line')stroke.prev=[x,y]
  }
}
led.addEventListener('pointerdown',e=>{
  if(!led.classList.contains('draw')||stroke||!menu.hidden)return
  e.preventDefault();led.setPointerCapture(e.pointerId)
  playing=playlist=false;elapsed=0;controls()
  const start=current().frames[frame]
  stroke={start,pixels:[...start],prev:point(e),ink:e.button===2||e.ctrlKey||tool==='rubber'?'0':'1'}
  paint(e)
})
led.addEventListener('pointermove',e=>{if(stroke)paint(e)})
led.addEventListener('lostpointercapture',()=>{
  if(!stroke)return
  const bits=stroke.pixels.join('')
  stroke=null;lastKey=''
  if(bits!==current().frames[frame]){
    checkpoint();current().frames[frame]=bits
    update();mini($('f'+frame),bits);store()
  }
})
led.addEventListener('contextmenu',e=>e.preventDefault())
window.lumaEvent=(event,v)=>{
  switch(event){
    case 'preferences':loadPreferences(v);render();break
    case 'history':Transfers.load(v);updateRecordStatus();break
    case 'devices':devicesChanged(v);break
    case 'load':case 'open':
      try{
        const p=LED.validate(JSON.parse(v))
        if(modal.open&&sendTarget)projectChanged()
        if(event==='open')checkpoint()
        project=p;choose(0)
        if(event==='open')store()
        else {hasDraft=true;savedStatus(true)}
      }catch{
        if(event==='load')tell('draftFailed')
        else toast('Das Projekt ist ungültig oder stammt aus einer anderen Version.')
      }
      break
    case 'command':
      if(!modal.open){
        dismissMenu()
        if(document.body.classList.contains('big')&&['new','open','history'].includes(v))act('expand')
        act(v)
      }
      break
    case 'progress':
      if($('progress')){
        $('progress').style.width=v+'%'
        $('percent').textContent=v+' %'
      }
      break
    case 'sent':
      sending=false
      dialog('Per USB übertragen','<p>Ziehe das Kabel ab, um die Playlist zu sehen.</p>'+(v===false?'<p class="red">Der Verlauf konnte nicht gespeichert werden. Lade eine Projektkopie herunter.</p>':'')+'<div class="actions">'+textButton('cancel','Fertig','primary')+'</div>')
      break
    case 'error':
      dialog(sending?'Übertragung fehlgeschlagen':html(v.title||'Aktion fehlgeschlagen'),'<p>'+html(v.message||v)+'</p>')
      sending=false;break
    case 'stored':if(v===storeId)savedStatus(true);break
    case 'storeError':savedStatus(false);toast(v);break
    case 'saved':
      if(modal.open&&$('usbNotice'))modal.close()
      LumaUpdates.confirmCopy()
      break
  }
}
setup()
