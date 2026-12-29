'use strict'
const PlaylistTempo = (() => {
  // Only move the controls that actually set the playback rate. A long
  // "still" can scroll, and a second effect can animate a static first layer.
  function rates(plan){
    if(!plan.group)return []
    if(!twoSpeeds(plan.m))return ['speed']
    if(plan.firstStatic)return ['secondSpeed']
    return plan.m.secondSpeed==null?['speed']:['speed','secondSpeed']
  }
  function mount(container,items,onChange,plans=items.map(m=>LED.plan(m,project.w,project.h))){
    const keys=plans.map(rates)
    const speeds=keys.flatMap((row,i)=>row.map(key=>items[i][key]??items[i].speed))
    const min=speeds.length?1-Math.max(...speeds):-1
    const max=speeds.length?8-Math.min(...speeds):1
    container.innerHTML=`<div class="playlistRate">
      <label for="tempoOffset">Tempo</label>
      <input type="range" id="tempoOffset" min="${min}" max="${max}" step="1" value="0">
      <output for="tempoOffset" id="tempoChange"></output>
      <button id="tempoReset" class="icon" aria-label="Ursprüngliches Tempo wiederherstellen" title="Ursprüngliches Tempo wiederherstellen">${ico('undo',16)}</button>
    </div>`
    const slider=$('tempoOffset'),reset=$('tempoReset')
    slider.disabled=!speeds.length
    function show(offset){
      const value=!speeds.length?'Standbild':!offset?'Original':
        (offset>0?'+':'−')+Math.abs(offset)+(Math.abs(offset)===1?' Stufe':' Stufen')
      $('tempoChange').textContent=value
      slider.setAttribute('aria-valuetext',value)
      range(slider)
      reset.disabled=!offset
    }
    slider.oninput=()=>{
      const offset=+slider.value
      show(offset)
      // Recompute from the originals, so hitting either limit is reversible.
      const adjusted=items.map((m,i)=>{
        const next={...m}
        if(offset)for(const key of keys[i])next[key]=LED.clamp((m[key]??m.speed)+offset,1,8)
        return next
      })
      onChange(adjusted,offset)
    }
    reset.onclick=()=>{slider.value=0;slider.oninput();slider.focus()}
    show(0)
  }

  let adjustedItems
  const seconds=ms=>(ms/1000).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})+' s'
  function open(){
    if(!data.plans.some(p=>p.group))return
    dialog('Playlist-Tempo',`<p>Mit dem Regler machst du alle Bewegungen schneller oder langsamer. Standbilder bleiben unverändert.</p>
      <div id="draftTempo"></div>
      <div id="tempoScenes"></div>
      <div class="space"><strong>Ein Durchlauf</strong><strong id="tempoDuration" aria-live="polite"></strong></div>
      <div id="tempoWarning" class="red" role="status" hidden></div>`,'applyTempo','Übernehmen')
    const apply=modal.querySelector('[data-a="applyTempo"]')
    function display({plans,size}){
      $('tempoScenes').innerHTML=plans.map((p,i)=>{
        const steps=rates(p).map(key=>p.m[key]??p.m.speed)
        const speed=steps.length?'Stufe '+steps.join(' + '):'Standbild'
        return `<div><span>${i+1} · ${html(label(p.m))}</span><small>${speed}</small><b>${seconds(p.duration)}</b></div>`
      }).join('')
      $('tempoDuration').textContent=seconds(plans.reduce((sum,p)=>sum+p.duration,0))
      $('tempoWarning').hidden=size<=8192
      $('tempoWarning').textContent='Die Playlist überschreitet die 8 KB des Schilds.'
    }
    adjustedItems=null
    apply.disabled=true
    mount($('draftTempo'),project.items,(items,offset)=>{
      adjustedItems=offset?items:null
      apply.disabled=!offset
      display(LED.compile(BadgeLight.output({...project,items},advancedLight)))
    },data.plans)
    display(data)
    $('tempoOffset').focus()
  }
  function apply(){
    if(!adjustedItems)return
    const phase=elapsed/selected().duration
    checkpoint()
    project.items=adjustedItems
    adjustedItems=null
    modal.close()
    render()
    elapsed=phase*selected().duration
    store()
  }
  return {mount,open,apply}
})()
