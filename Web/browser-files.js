'use strict'

// Keep the editor's existing draft and preferences keys. A downloaded project
// is also readable by the macOS app and independent of browser storage.
globalThis.LumaFiles=(()=>{
  const projectLimit=1_048_576
  const notify=(event,value)=>window.lumaEvent(event,value)
  const error=(title,message)=>notify('error',{title,message})
  const fits=text=>typeof text==='string'&&new TextEncoder().encode(text).length<=projectLimit
  let damagedDraft=null,loading=false

  function download(title,suffix,content,type){
    const name=title.replace(/[\/\\:*?"<>|\x00-\x1f\x7f]/g,'-').replace(/^[.\s]+|[.\s]+$/g,'')||'Luma'
    const link=document.createElement('a')
    link.download=name+suffix
    link.href=URL.createObjectURL(new Blob([content],{type}))
    link.hidden=true
    document.body.append(link)
    try{link.click()}
    finally{
      link.remove()
      // Some browsers start reading the URL after the click handler returns.
      setTimeout(()=>URL.revokeObjectURL(link.href),30_000)
    }
  }

  function openProject(){
    if(loading)return
    const input=document.createElement('input')
    input.type='file'
    input.accept='.json,application/json'
    input.hidden=true
    input.oncancel=()=>input.remove()
    input.onchange=async()=>{
      const file=input.files[0]
      input.remove()
      if(!file)return
      if(file.size>projectLimit)return error('Projekt nicht geöffnet','Die Projektdatei ist größer als 1 MB.')
      let text
      loading=true
      try{
        // Decode strictly and strip an optional UTF-8 byte order mark.
        text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
      }catch{
        return error('Projekt nicht geöffnet','Die Datei lässt sich nicht lesen. Wähle eine Luma-Projektdatei.')
      }finally{loading=false}
      notify('open',text) // The editor validates the project before replacing the draft.
    }
    document.body.append(input)
    input.click()
  }

  function store({text,storeId}){
    if(!fits(text))return notify('storeError','Das Projekt ist größer als 1 MB. Entferne Bilder oder Motive.')
    try{
      if(damagedDraft!==null){
        localStorage.setItem('lumaBackup-'+Date.now(),damagedDraft)
        damagedDraft=null
      }
      localStorage.setItem('luma',text)
    }catch{
      return notify('storeError','Der Browser konnte den Entwurf nicht speichern. Lade eine Projektkopie herunter.')
    }
    notify('stored',storeId)
  }

  function readHistory(){
    const entries=JSON.parse(localStorage.getItem('lumaHistory')??'[]')
    if(!Array.isArray(entries)||entries.some(e=>!Number.isFinite(e?.time)||typeof e.text!=='string'))throw Error()
    return entries
  }
  const remember=()=>localStorage.getItem('lumaRemember')!=='false'
  function showHistory(){
    let enabled=false,entries
    try{
      enabled=remember()
      entries=readHistory()
    }catch{
      return notify('history',{enabled,unreadable:true})
    }
    notify('history',{enabled,entries})
  }
  // Only called after a successful transfer. A storage failure must not
  // turn success on the device into a transfer error or erase a damaged log.
  function record(text){
    try{
      if(!remember())return true
      if(!fits(text))return false
      const entries=readHistory().filter(entry=>entry.text!==text)
      entries.unshift({time:Date.now(),text})
      localStorage.setItem('lumaHistory',JSON.stringify(entries.slice(0,10)))
    }catch{return false}
    showHistory()
    return true
  }

  function ready(){
    let preferences,draft
    try{
      preferences=localStorage.getItem('lumaViewer')
      draft=localStorage.getItem('luma')
    }catch{
      notify('storeError','Lokaler Speicher ist gesperrt. Lade deine Projekte als Datei herunter.')
    }
    if(preferences)notify('preferences',preferences)
    if(draft!=null)notify('load',draft)
    showHistory()
  }

  function handle(event,values={}){
    switch(event){
      case 'ready':return ready()
      case 'open':return openProject()
      case 'store':return store(values)
      case 'draftFailed':
        damagedDraft=localStorage.getItem('luma')
        return error('Entwurf nicht lesbar','Vor der nächsten Änderung sichert Luma den bisherigen Entwurf im Browser. Du kannst auch eine Projektkopie öffnen.')
      case 'preferences':
        try{localStorage.setItem('lumaViewer',values.text)}
        catch{
          error('Einstellungen nicht gesichert','Prüfe den lokalen Speicher deines Browsers.')
          return false
        }
        return true
      case 'keepLog':case 'clearLog':
        try{
          if(event==='keepLog')localStorage.setItem('lumaRemember',String(values.enabled))
          else localStorage.removeItem('lumaHistory')
        }catch{
          return error('Sendeverlauf','Der Browser konnte die Änderung nicht speichern.')
        }
        return showHistory()
      case 'guide':return download('Luma-LLM','.txt',values.text,'text/plain;charset=utf-8')
      case 'save':
        if(!fits(values.text))return error('Projekt nicht gesichert','Das Projekt ist größer als 1 MB. Entferne Bilder oder Motive.')
        try{download(values.title,'.luma.json',values.text,'application/json')}
        catch{return error('Projekt nicht gesichert','Der Download konnte nicht gestartet werden.')}
        return notify('saved',true)
      case 'gif':
        try{download(values.title,'.gif',LumaGIF.encode(values),'image/gif')}
        catch{return error('GIF-Export fehlgeschlagen','Das GIF konnte nicht erstellt oder heruntergeladen werden.')}
        return notify('gifSaved',true)
    }
  }
  window.addEventListener?.('storage',e=>{
    if(e.key===null||e.key==='lumaRemember'||e.key==='lumaHistory')showHistory()
  })
  return {handle,record,get loading(){return loading}}
})()
