'use strict'
// One tooltip for the whole editor, including regenerated controls and dialogs.
;(() => {
  // Visible labels already explain most controls. Reserve popovers for
  // icon buttons, effects and controls whose disabled state needs context.
  const hints={
    color:'Die Farbe gilt für Vorschau und GIF.',
    'tool:pencil':'Rechtsklick löscht einen Pixel.',
    move:'Pixel am Rand fallen weg.',
    entry:'Umbenennen, duplizieren, verschieben oder entfernen.',
    pin:'Angeheftete Motive bleiben beim Mischen erhalten.'
  }
  const unavailable={
    play:'Wähle einen Effekt für eine bewegte Vorschau.',
    review:'Verbinde ein einzelnes unterstütztes Schild.',
    copyFrame:'Die Animation enthält bereits 123 Bilder.',
    addFrame:'Die Animation enthält bereits 123 Bilder.',
    add:'Alle acht Plätze sind belegt. Entferne zuerst ein Motiv.',
    gif:'Wähle ein Motiv mit sichtbaren Pixeln.',
    random:'Für diese Auswahl gibt es keine Vorlagen.',
    playlistTempo:'Die Playlist enthält nur Standbilder.',
    shuffle:'Gib einen Platz frei oder wähle mehr Vorlagen aus.'
  }
  const symbols=['Herz','Herzumriss','Stern','Sternumriss','Smiley','Gefüllter Smiley','Blitz','Note','Noten','Häkchen','Kreuz','Funkeln','Pfeil links','Pfeil oben','Pfeil rechts','Pfeil unten','Raute','Sonne','Punkt','Unendlich','Mond','Krone','Blume','Wolke','Flugzeug','Plus','Fahne','Brief','Tasse','Regenschirm']

  function describe(el){
    const [key,arg]=(el.dataset.a||'').split(':')
    if(key==='symbol'&&el.closest('.symbols'))return [symbols[Array.from(el.parentElement.children).indexOf(el)]||arg]
    const label=el.getAttribute('aria-label')
    const name=label||el.textContent.trim()
    if(!name)return
    if(el.disabled&&unavailable[key])return [name,unavailable[key]]
    if(key==='effect'||key==='mix'){
      if(el.disabled&&LED.isSequence(arg))return [name,'Wähle zuerst einen bewegten ersten Effekt.']
      if(key==='effect'&&editingSecond&&arg==='still')return
      if(EffectTips[arg])return [name,EffectTips[arg]]
    }
    if(getComputedStyle(el).fontSize==='0px')return [name]
    if(!label||el.innerText.trim())return
    const shortcut=key==='expand'&&el.getAttribute('aria-expanded')==='true'?'Esc':
      key==='cancel'?'Esc':shortcuts[key]
    return [label,hints[el.dataset.a]||hints[key],shortcut]
  }

  const tip=document.createElement('div')
  tip.id='tooltip'
  tip.setAttribute('role','tooltip')
  tip.innerHTML='<div><strong></strong><kbd></kbd></div><span></span>'
  const heading=tip.querySelector('strong'),keycap=tip.querySelector('kbd'),detail=tip.querySelector('span')
  let target=null,timer,keyboard=false
  const observer=new MutationObserver(()=>{
    if(!target?.isConnected||!target.getClientRects().length)hide()
  })
  function hide(){
    clearTimeout(timer)
    observer.disconnect()
    target?.removeAttribute('aria-describedby')
    target=null
    tip.remove()
  }
  function show(el){
    if(!el.isConnected||!el.getClientRects().length||modal.open&&!modal.contains(el))return hide()
    const info=describe(el)
    if(!info)return hide()
    const [name,hint,shortcut]=info
    heading.textContent=name
    detail.textContent=hint||''
    keycap.hidden=!shortcut
    keycap.textContent=shortcut||''
    ;(modal.open?modal:document.body).append(tip)
    if(hint||shortcut)el.setAttribute('aria-describedby',tip.id)
    const r=(el.closest('label')||el).getBoundingClientRect()
    const w=tip.offsetWidth,h=tip.offsetHeight,gap=9
    let x=(r.left+r.right-w)/2,y=r.top-h-gap
    if(y<30)y=r.bottom+gap
    // Keep neighboring menu items accessible, including the symbol picker.
    if(el.closest('#menu')){
      const m=menu.getBoundingClientRect()
      x=m.right+gap+w<innerWidth?m.right+gap:m.left-w-gap
      y=(r.top+r.bottom-h)/2
    }
    tip.style.left=Math.round(LED.clamp(x,10,innerWidth-w-10))+'px'
    tip.style.top=Math.round(LED.clamp(y,30,innerHeight-h-10))+'px'
    observer.observe(document.body,{childList:true,subtree:true})
  }
  function control(node){
    return node?.closest?.('button')
  }
  function schedule(el,delay){
    if(el===target)return
    hide()
    if(!el)return
    target=el
    timer=setTimeout(()=>show(el),delay)
  }
  document.addEventListener('pointerover',e=>{
    if(e.pointerType==='touch'||e.buttons)return
    schedule(control(e.target),400)
  })
  document.addEventListener('pointerout',e=>{
    if(target&&control(e.relatedTarget)!==target)hide()
  })
  document.addEventListener('focusin',e=>{if(keyboard)schedule(control(e.target),300)})
  document.addEventListener('focusout',hide)
  document.addEventListener('keydown',e=>{keyboard=e.key==='Tab';hide()},true)
  document.addEventListener('pointerdown',()=>{keyboard=false;hide()},true)
  for(const type of ['dragstart','input','scroll','close','click'])document.addEventListener(type,hide,true)
  window.addEventListener('blur',hide)
  window.addEventListener('resize',hide)
})()
