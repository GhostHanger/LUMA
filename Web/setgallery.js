'use strict'
// The picker and the visible cards share one filtered selection. Only the
// current preview is compiled, so browsing never modifies the draft.
const SetGallery=(()=>{
  const {sets,story,premieres}=badgePlaylists
  const favorites=new Set()
  const choices=sets.map(([category,title,source],index)=>({
    category,title,source,index,film:typeof source==='function',
    label:category===title?title:category+' · '+title
  })).sort((a,b)=>a.label.localeCompare(b.label,'de'))
  const films=choices.filter(c=>c.film)
  const premiereTags=new Map(premieres.flatMap(([label,rows])=>rows.map(row=>[row,'Neu '+label])))
  const topics=[...new Set(choices.map(c=>c.category))]
  // Give the first rows a mix of subjects, just like the template gallery.
  const highlights=['Ein Katzenkuss für dich','Rummel bei Nacht','Familie Kaiserpinguin','Arcade','Apollo 11 · 1969',
    'Auf leisen Pfoten','Engel im Sofaeinsatz','Flugschau','Toast im Orbit','Das Ei aus dem All',
    'Die Reise der Störche','Rosinenbomber über Berlin · 1948']
  const seconds=v=>(v/1000).toFixed(1).replace('.',',')
  const visible=new Set()
  let observer,collection,onlyFavorites,preview,initial,cacheWidth
  // Keep the filmstrip, the hovered card and the player on the same cuts.
  // A clip can use a different frame rate, even within a single short film.
  function timeline(clips){
    let duration=0
    const starts=clips.map(clip=>{
      const start=duration
      duration+=clip.duration??1000*clip.frames.length/Tempo.fps(clip.speed)
      return start
    })
    return {starts,duration}
  }
  function playhead(track,ms){
    const {starts,duration}=track
    const time=Math.max(0,Math.min(ms,duration-.001))
    let i=starts.length-1
    while(i>0&&time<starts[i])i--
    const end=starts[i+1]??duration
    return {i,local:time-starts[i],phase:(time-starts[i])/(end-starts[i])}
  }
  function scenes(c){
    if(!c.scenes)c.scenes=c.film?c.source(project.w,project.h):c.source.map(id=>art.find(a=>a.id===id))
    return c.scenes
  }
  function searchText(c){
    return c.search??=Library.normalize([c.label,c.film?'Kurzfilm':'Playlist',
      premiereTags.get(sets[c.index]),
      ...scenes(c).map(a=>Library.keywords(a,c.category))].join(' '))
  }
  function open(topic){
    if(cacheWidth!==project.w){
      cacheWidth=project.w
      for(const c of choices)c.scenes=null
    }
    const defaultSet=choices.find(c=>sets[c.index]===story)
    initial=topic===story[0]?defaultSet:choices.find(c=>c.category===topic)||defaultSet
    preview=null
    onlyFavorites=false
    dialog(ico('playlist',24)+'Fertige Playlists',`
      <div id="filmTools">
        <div class="groupChoice" role="group" aria-label="Playlist-Typ">
          <button id="allSets">Alle <b>${choices.length}</b></button>
          <button id="filmSets">${ico('film',17)}Kurzfilme <b>${films.length}</b></button>
        </div>
        <div class="field">${ico('search',17)}
          <input type="text" id="setSearch" aria-label="Playlists suchen" placeholder="Titel, Themen oder Szenen" maxlength="60" autocomplete="off" spellcheck="false">
          <button id="clearSetSearch" class="icon" aria-label="Suche löschen" hidden>${ico('close',14)}</button>
        </div>
      </div>
      <section id="setStage" aria-label="Vorschau">
        <div id="setPreview"></div>
        <div id="filmPlayer" hidden>
          <canvas id="filmScreen" aria-label="Filmvorschau"></canvas>
          <div id="filmControls"><button class="icon" id="filmToggle"></button>
            <input id="filmSeek" type="range" min="0" max="1000" value="0" aria-label="Filmposition">
            <span id="filmClock"></span>
            <button id="filmExpand" class="icon" aria-label="Film vergrößern" aria-expanded="false">${ico('expand',18)}</button>
          </div>
          <div id="filmCaption"></div>
        </div>
        <div id="setDetail">
          <div id="setNav"><span id="setType"></span><span id="setTopic"></span>
            <div class="spacer"></div>
            ${button('prevSet','left','Vorherige Playlist')}${button('nextSet','right','Nächste Playlist')}
          </div>
          <div id="setPicker">
            <h2 id="setTitle"></h2>${ico('chevron',19)}
            <select id="preset" aria-label="Playlist auswählen"></select>
          </div>
          <div id="setInfo" class="message"></div>
          <div id="setTempo"></div>
          <div id="setActions">
            <button id="watchSet" class="secondary">${ico('play',16)}Als Film ansehen</button>
            ${textButton('loadSet','Als Entwurf laden','primary')}
          </div>
          <p>Ersetzt deinen Entwurf. Mit „Rückgängig“ holst du ihn zurück.</p>
        </div>
      </section>
      <div id="setFilters" class="filters">
        <div class="selection"><select id="setCategory" aria-label="Playlist-Thema">
          <option value="Alle">Alle Themen</option>${topics.map(t=>`<option>${html(t)}</option>`).join('')}
        </select>${ico('chevron',15)}</div>
        <button id="setFavorites" class="secondary" aria-pressed="false">${ico('fav',17)}Favoriten</button>
        <span id="setCount" class="dim" role="status"></span>
      </div>
      <div id="setResults" aria-label="Playlists"></div>`)
    const grid=$('setResults'),search=$('setSearch')
    observer=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(isIntersecting)visible.add(target)
        else visible.delete(target)
      }
    },{root:grid,rootMargin:'90px'})
    const collapse=e=>{
      if(!$('setStage')?.classList.contains('wide'))return
      e.preventDefault()
      expand(false)
    }
    modal.addEventListener('cancel',collapse)
    modal.addEventListener('close',()=>{
      modal.removeEventListener('cancel',collapse)
      observer.disconnect()
      visible.clear()
      preview=null
    },{once:true})
    $('preset').onchange=()=>selectSet(+$('preset').value)
    $('allSets').onclick=()=>listSets(choices)
    $('filmSets').onclick=()=>listSets(films)
    $('setCategory').onchange=()=>listSets(collection)
    $('setFavorites').onclick=()=>{
      onlyFavorites=!onlyFavorites
      listSets(collection)
    }
    search.oninput=()=>listSets(collection)
    $('clearSetSearch').onclick=()=>{
      search.value=''
      search.focus()
      listSets(collection)
    }
    search.onkeydown=e=>{
      if(e.key==='Escape'&&search.value){
        e.preventDefault()
        $('clearSetSearch').click()
      }
    }
    grid.onclick=e=>{
      const tile=e.target.closest('.setTile')
      if(!tile)return
      const index=+tile.dataset.index,star=e.target.closest('.star')
      if(!star)return selectSet(index)
      const title=sets[index][1]
      if(favorites.has(title))favorites.delete(title)
      else favorites.add(title)
      savePreferences()
      if(onlyFavorites)listSets(collection)
      else updateStar(star,title)
    }
    $('setPreview').onclick=e=>{
      const scene=e.target.closest('button')
      if(!scene)return
      watch(true,+scene.dataset.scene)
      $('filmToggle').focus()
    }
    $('watchSet').onclick=()=>watch($('filmPlayer').hidden)
    $('filmExpand').onclick=()=>expand(!$('setStage').classList.contains('wide'))
    $('filmToggle').onclick=()=>setPlaying(!preview.running)
    $('filmSeek').oninput=e=>{
      preview.position=preview.duration*e.target.value/1000
      preview.last=preview.tenth=null
      paintFilm(performance.now())
    }
    listSets(choices)
  }
  function updateStar(star,title){
    const saved=favorites.has(title)
    star.setAttribute('aria-pressed',saved)
    star.setAttribute('aria-label',(saved?'Aus Favoriten entfernen':'Als Favorit merken')+' · '+title)
  }
  function listSets(list){
    collection=list
    const category=$('setCategory').value,query=$('setSearch').value
    const terms=Library.normalize(query).split(/\s+/).filter(Boolean)
    const matches=list.filter(c=>(category==='Alle'||c.category===category)&&
      (!onlyFavorites||favorites.has(c.title))&&terms.every(t=>searchText(c).includes(t)))
    const current=preview?.choice||initial
    const match=matches.includes(current)?current:matches.find(c=>c.category===current.category)||matches[0]
    const picker=$('preset'),grid=$('setResults')
    picker.innerHTML=matches.map(c=>`<option value="${c.index}" ${c===match?'selected':''}>${html(c.label)}</option>`).join('')
    for(const [id,active] of [['allSets',list===choices],['filmSets',list===films]]){
      $(id).classList.toggle('active',active)
      $(id).setAttribute('aria-pressed',active)
    }
    $('setCategory').classList.toggle('active',category!=='Alle')
    $('setFavorites').setAttribute('aria-pressed',onlyFavorites)
    $('clearSetSearch').hidden=!query
    $('setCount').textContent=matches.length+(matches.length===choices.length?' Playlists':' Treffer')
    $('setStage').hidden=!match
    modal.querySelector('[data-a=loadSet]').disabled=!match
    for(const b of $('setNav').querySelectorAll('button'))b.disabled=matches.length<2
    observer.disconnect()
    visible.clear()
    if(!match){
      preview=null
      const empty=onlyFavorites&&!favorites.size
      grid.innerHTML=`<div class="emptyGallery">${ico(empty?'fav':'search',32)}
        <h2>${empty?'Noch keine Favoriten':'Keine passenden Playlists'}</h2>
        <span>${empty?'Mit dem Stern an einer Karte merkst du dir eine Playlist.':'Ändere die Suche oder setze die Filter zurück.'}</span>
        <button class="secondary" id="setReset">Alle Playlists zeigen</button></div>`
      $('setReset').onclick=()=>{
        $('setCategory').value='Alle'
        $('setSearch').value=''
        onlyFavorites=false
        listSets(choices)
        $('setSearch').focus()
      }
      return
    }
    // Keep the jump list alphabetical, including when a topic is preselected.
    const featured=category==='Alle'&&!terms.length&&!onlyFavorites
    const rank=c=>c===initial?-1:highlights.includes(c.title)?highlights.indexOf(c.title):highlights.length
    const cards=featured?matches.slice().sort((a,b)=>rank(a)-rank(b)):matches
    grid.innerHTML=cards.map(c=>`<div class="setTile" data-index="${c.index}">
      <button class="setCard" aria-label="${html(c.label)}${c.film?' · Kurzfilm':''}" aria-pressed="false">
        <canvas aria-hidden="true"></canvas>
        <strong>${html(c.title)}</strong>
        <small>${html(c.category)}${c.film?'<b>'+ico('film',14)+'Kurzfilm</b>':''}</small>
      </button>
      <button class="star">${ico('fav',17)}</button>
    </div>`).join('')
    Array.from(grid.children).forEach((tile,i)=>{
      const canvas=tile.querySelector('canvas')
      canvas.choice=cards[i]
      observer.observe(canvas)
      updateStar(tile.querySelector('.star'),cards[i].title)
    })
    grid.scrollTop=0
    selectSet(match.index)
  }
  function step(direction){
    const picker=$('preset')
    if(!picker.length)return
    picker.selectedIndex=(picker.selectedIndex+direction+picker.length)%picker.length
    selectSet(+picker.value)
  }
  function selectSet(index){
    const c=choices.find(x=>x.index===index)
    $('preset').value=index
    const grid=$('setResults')
    grid.querySelector('.setCard[aria-pressed=true]')?.setAttribute('aria-pressed',false)
    const card=grid.querySelector(`[data-index="${index}"] .setCard`)
    card.setAttribute('aria-pressed',true)
    if(preview?.choice!==c)previewChoice(c)
    if(!$('setStage').classList.contains('wide'))card.scrollIntoView({block:'nearest'})
  }
  function previewChoice(c){
    const items=scenes(c).map(LED.fromArt)
    preview={choice:c,items,position:0}
    $('setTitle').textContent=c.title
    $('setTopic').textContent=c.category
    $('setType').innerHTML=c.film?ico('film',16)+'Kurzfilm':ico('playlist',16)+'Playlist'
    $('setPreview').innerHTML=items.map((a,i)=>`<button data-scene="${i}" aria-label="Ab Szene ${i+1} abspielen · ${html(a.name)}">
      <canvas></canvas><span>${i+1} · ${html(a.name)}</span>${ico('play',13)}</button>`).join('')
    compileSet(items)
    PlaylistTempo.mount($('setTempo'),items,compileSet,preview.plans)
    if(!$('filmPlayer').hidden)startFilm()
  }
  function compileSet(items){
    const p=preview
    const {size,issue,plans}=LED.compile(BadgeLight.output({...project,items},advancedLight))
    // Preserve the current frame and pause state across changes in duration.
    const track=timeline(plans)
    if(p.plans){
      const {i,phase}=playhead(p,p.position)
      p.position=track.starts[i]+phase*plans[i].duration
      p.last=p.tenth=null
    }
    p.items=items
    p.plans=plans
    Object.assign(p,track)
    $('setInfo').textContent=issue||items.length+' Motive · '+seconds(p.duration)+' s · '+
      (size/1024).toLocaleString('de-DE',{maximumFractionDigits:1})+' / 8 KB'+
      (p.choice.source[0]==='neujahr-countdown'?' · Countdown als Schleife':'')
    modal.querySelector('[data-a=loadSet]').disabled=!!issue
  }
  function expand(wide){
    $('setStage').classList.toggle('wide',wide)
    const control=$('filmExpand')
    control.innerHTML=ico(wide?'shrink':'expand',18)
    control.setAttribute('aria-expanded',wide)
    control.setAttribute('aria-label',wide?'Film verkleinern':'Film vergrößern')
    if(!wide)$('setResults').querySelector('[aria-pressed=true].setCard')?.scrollIntoView({block:'nearest'})
  }
  function watch(play,scene=0){
    if(!play&&$('setStage').classList.contains('wide'))expand(false)
    $('setPreview').hidden=play
    $('filmPlayer').hidden=!play
    $('watchSet').innerHTML=play?ico('grid',16)+'Szenenübersicht':ico('play',16)+'Als Film ansehen'
    if(play)startFilm(scene)
  }
  function startFilm(scene=0){
    preview.position=preview.starts[scene]
    preview.rendered=preview.tenth=null
    setPlaying(true)
    paintFilm(performance.now())
  }
  function setPlaying(running){
    preview.running=running
    preview.last=null
    const button=$('filmToggle')
    button.innerHTML=ico(running?'pause':'play',16)
    button.setAttribute('aria-label',running?'Film anhalten':'Film fortsetzen')
  }
  function paintFilm(time){
    const p=preview
    if(p.running&&p.last!==null)p.position=(p.position+Math.max(0,time-p.last))%p.duration
    p.last=time
    const {i,local}=playhead(p,p.position)
    const plan=p.plans[i]
    const key=i+':'+Math.floor(local*plan.frames.length/plan.duration)
    if(p.rendered!==key){
      p.rendered=key
      drawLED(LED.preview(plan,local),$('filmScreen'))
      $('filmCaption').textContent=(i+1)+' / '+p.plans.length+' · '+plan.m.name
    }
    const tenth=i+':'+Math.round(p.position/100)
    if(p.tenth===tenth)return
    p.tenth=tenth
    const pos=$('filmSeek')
    pos.value=Math.round(1000*p.position/p.duration)
    range(pos)
    $('filmClock').textContent=seconds(p.position)+' / '+seconds(p.duration)+' s'
    pos.setAttribute('aria-valuetext',seconds(p.position)+' Sekunden · '+plan.m.name)
  }
  function paint(time){
    if(!preview)return
    if(!$('filmPlayer').hidden)paintFilm(time)
    else $('setPreview').querySelectorAll('canvas').forEach((canvas,i)=>{
      const plan=preview.plans[i]
      const frame=Math.floor((time%plan.duration)/plan.duration*plan.frames.length)
      if(canvas.frame!==frame){mini(canvas,plan.frames[frame]);canvas.frame=frame}
    })
    if($('setStage').classList.contains('wide'))return
    for(const canvas of visible){
      const clips=canvas.choice===preview.choice?preview.items:scenes(canvas.choice)
      const hover=canvas.parentElement.matches(':hover,:focus-visible')
      let frame
      if(hover){
        if(canvas.track?.clips!==clips)canvas.track={...timeline(clips),clips,start:time}
        const track=canvas.track
        const {i,phase}=playhead(track,(time-track.start)%track.duration)
        const frames=clips[i].frames
        frame=frames[Math.floor(phase*frames.length)]
      }else{
        canvas.track=null
        const a=clips[0]
        frame=a.frames[Math.floor(time*Tempo.fps(a.speed)/1000)%a.frames.length]
      }
      if(canvas.bits!==frame){mini(canvas,frame);canvas.bits=frame}
    }
  }
  return {open,step,paint,favorites,selection:()=>preview&&{title:preview.choice.title,items:preview.items}}
})()
