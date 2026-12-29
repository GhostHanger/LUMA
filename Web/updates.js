'use strict'

// Release notes belong to the running editor. A waiting worker reports only
// the number from its own cache, never replacing the open tab's notes.
const LumaUpdates=(()=>{
  let releases=[], pending=null, targetVersion='', deferred=false, switching=false
  let registration, controller, timeout, backup, lastCheck=0

  async function loadNotes(){
    const response=await fetch('./CHANGELOG.md')
    if(!response.ok)throw Error()
    const notes=await response.text()
    for(const line of notes.split(/\r?\n/)){
      const heading=line.match(/^## (\d+\.\d+\.\d+)$/)
      if(heading)releases.push({version:heading[1],items:[]})
      else if(line.startsWith('- ')&&releases.length)releases.at(-1).items.push(line.slice(2))
    }
    if(!releases.length)throw Error()
    const label=$('version')
    label.textContent='v'+releases[0].version
    label.setAttribute('aria-label','Luma '+releases[0].version+' · Änderungen anzeigen')
    label.hidden=false
    render()
  }

  function changes(){
    const entries=releases.map(({version,items})=>
      '<section><h2>Version '+html(version)+'</h2><ul>'+
      items.map(item=>{
        const [title,...detail]=item.split(' · ')
        return '<li>'+(detail.length?'<strong>'+html(title)+'</strong> '+html(detail.join(' · ')):html(item))+'</li>'
      }).join('')+'</ul></section>').join('')
    const action=pending?'<div class="actions">'+textButton('showUpdate','Update anzeigen')+'</div>':''
    dialog(ico('spark',21)+'Was ist neu?', '<div id="changelog">'+entries+action+'</div>')
  }

  function render(){
    const number=targetVersion&&targetVersion!==releases[0]?.version?' '+targetVersion:''
    $('updateText').textContent=number?'Luma'+number+' ist verfügbar.':'Ein Update für Luma ist verfügbar.'
    $('version').classList.toggle('pending',!!pending)
    $('updateNotice').hidden=!pending||deferred
    for(const btn of $('updateNotice').querySelectorAll('button'))btn.disabled=switching
  }

  function offer(worker){
    if(!worker||worker===pending)return
    pending=worker
    targetVersion=''
    deferred=false
    render()
    worker.postMessage('luma-version')
  }

  function watch(worker){
    if(!worker)return
    worker.addEventListener('statechange',()=>{
      if(worker.state==='installed'&&registration.active)offer(worker)
      if(worker.state==='redundant'&&pending===worker){
        pending=null
        render()
      }
    })
  }

  function check(){
    if(!registration||document.hidden||!navigator.onLine||Date.now()-lastCheck<60_000)return
    lastCheck=Date.now()
    registration.update().catch(()=>{}) // Offline or a temporary network failure.
  }

  async function start(){
    if(location.protocol==='file:')return
    loadNotes().catch(()=>{}) // Keep the editor usable if metadata is unavailable.
    if(!window.isSecureContext||!('serviceWorker' in navigator))return
    const service=navigator.serviceWorker
    controller=service.controller
    service.addEventListener('message',e=>{
      if(e.source!==pending||e.data?.type!=='luma-version')return
      targetVersion=e.data.version
      render()
    })
    service.addEventListener('controllerchange',()=>{
      const previous=controller
      controller=service.controller
      if(!previous||!controller||controller===previous)return
      // Another tab may have accepted the update. Never reload that tab's peers.
      if(switching&&pending===controller)finish()
      else offer(controller)
    })
    try{
      registration=await service.register('./sw.js',{updateViaCache:'none'})
      registration.addEventListener('updatefound',()=>watch(registration.installing))
      watch(registration.installing)
      if(registration.active)offer(registration.waiting)
      lastCheck=Date.now()
      document.addEventListener('visibilitychange',check)
      window.addEventListener('online',check)
      setInterval(check,60*60*1000)
    }catch{toast('Der Offline-Modus ist hier nicht verfügbar.')}
  }

  function safeToReload(){
    if(sending||modal.open||stroke||dragIndex>=0)return false
    if(LumaFiles.loading){
      toast('Warte, bis dein Projekt geladen ist.')
      return false
    }
    if(!hasDraft)return true
    const draft=JSON.stringify(project)
    if(backup===draft)return true
    if(!$('saved').classList.contains('red')){
      try{
        const saved=localStorage.getItem('luma')
        if(saved===draft||JSON.stringify(LED.validate(JSON.parse(saved)))===draft)return true
      }catch{ /* Missing or blocked storage cannot preserve this draft. */ }
    }
    dialog('Entwurf zuerst sichern','<p id="updateConflict">Dein Entwurf in diesem Tab weicht vom Browser-Speicher ab. Lade eine Kopie herunter, bevor du Luma neu lädst.</p>','save','Kopie sichern')
    return false
  }

  function confirmCopy(){
    if(!modal.open||!$('updateConflict'))return
    dialog('Kopie gesichert?','<p>Prüfe, ob die Datei in deinen Downloads liegt. Nach dem Update kannst du sie über den Projektnamen wieder öffnen.</p>','updateWithCopy','Jetzt aktualisieren')
  }

  function withCopy(){
    backup=JSON.stringify(project)
    modal.close()
    apply()
  }

  function finish(){
    clearTimeout(timeout)
    switching=false
    render()
    if(safeToReload())location.reload()
  }

  function apply(){
    if(!pending||switching)return
    if(pending===navigator.serviceWorker.controller)return finish()
    if(!safeToReload())return
    switching=true
    render()
    timeout=setTimeout(()=>{
      switching=false
      render()
      toast('Das Update ist noch nicht bereit. Versuche es gleich noch einmal.')
    },12000)
    pending.postMessage('luma-activate')
  }

  function later(){deferred=true;render()}
  function show(){modal.close();deferred=false;render()}
  return {start,changes,later,show,apply,confirmCopy,withCopy}
})()
