'use strict'
const Library = (() => {
  const spotlight=['kirmes-riesenrad','kosmos-rover','hund-frisbee','bahn-schnellzug',
    'optik-linsen','robo-duett','wald-eichhorn','hafen-frachter','zirkus-jonglage','spiel-ente',
    'berg-gondel','vogel-kueken','west-ritt','garten-sonnenblume','labor-wiege','kino-klappe',
    'stadt-fernsehturm','insekt-wabe','sage-riese','hof-kuh',
    'katzen-karton','dino-rex','flug-looping','werk-drucker','katzen-wolle','dino-langhals','flug-zeppelin','werk-getriebe',
    'meer-hai','motor-formel','face-love','rescue-feuerwehr','food-burger','spuk-kuerbis','musik-gitarre','bau-bagger',
    'wild-elefant','love-brief','sport-elfmeter','pirat-flagge','xmas-schlitten','cyber-robot',
    'neujahr-herz','hexe-flug','game-pad','neujahr-skyline','arc-runner','hexe-hut','neujahr-2027','hexe-besen',
    'mil-panzer','party-disco','quest-drache','c3-signal','mil-jet','rakete','qualle','cube','ufo','c3-mate','lagerfeuer','dna','geist','dampflok','iris','leuchtturm','herz','beats','krabbe','c3-start']
  const all='Alle'
  const tags={
    Gaming:'Arcade Gamer Games Spiele Zocken Retro',Hexen:'Magie Halloween Witch Zauberei',
    Silvester:'Neujahr Jahreswechsel New Year',Fantasy:'RPG Abenteuer Magie',Party:'Feier Festival',
    '40C3':'CCC40 CCC Chaos Congress Hamburg', 'Militär':'Militaer Military Armee Army Bundeswehr',
    'Food & Drinks':'Essen Getränke Getraenke Küche Snacks',Liebe:'Love Romantik Valentinstag',
    Weihnachten:'Christmas Xmas Advent Winter', Musik:'Konzert Festival Bühne Music Instrument Band',
    Motorsport:'Rennen Rennsport Racing', Einsatzkräfte:'Blaulicht Einsatzkraefte Rettung Notruf',
    Baustelle:'Bau Maschinen Construction', Grusel:'Halloween Horror Monster Spuk',Piraten:'Seeräuber Piratenschiff',
    Safari:'Afrika Zoo Wildtiere Tiere',Unterwasser:'Ozean Meer Tauchen Aquarium',Cyber:'Computer IT Nerd Tech Digital',
    Gesichter:'Emoji Smileys Reaktionen Gesicht Emotionen',
    Katzen:'Katze Kater Mieze Kätzchen Cat Kitten',Werkstatt:'Werkzeug Handwerk Bauen DIY',
    Fliegerei:'Flugzeug Flugzeuge Flug Luftfahrt Aviation',Dinosaurier:'Dinosaurier Dino Urzeit Jurassic',
    Hunde:'Hund Welpe Dog Haustier Tiere', Waldtiere:'Wald Tiere Wildtiere', Insekten:'Käfer Insekt Tiere',
    Vögel:'Vogel Voegel Bird Tiere',Bauernhof:'Landwirtschaft Farm Land',Garten:'Blumen Pflanzen Botanik Garden',
    Eisenbahn:'Zug Schiene Bahnhof Lok Train Bahn',Stadtleben:'Stadt City Alltag',Hafen:'Schiffe Schiff Meer Elbe Hamburg',
    Berge:'Alpen Gebirge Berg Wandern', 'Wilder Westen':'Western Cowboy Wild West',
    Jahrmarkt:'Kirmes Rummel Volksfest',Zirkus:'Manege Circus',Kino:'Film Cinema Movie',
    Spielzeug:'Spielzeug Kinder Toy',Märchen:'Maerchen Sagen Zauber',Robotik:'Roboter Robot Technik',
    Weltraum:'Space Universum Kosmos Raumfahrt',Forschung:'Labor Wissenschaft Physik Science',
    Illusionen:'Optik Optische Muster Geometrie Abstrakt',Feuerwerk:'Fireworks',Abstrakt:'Geometrie Muster',Technik:'Elektronik Technologie',Symbole:'Zeichen Icons'
  }
  const aliases={
    'kosmos-kran':'Mars Perseverance Skycrane','kosmos-probe':'Mars Rover Perseverance',
    'kosmos-rover':'Mars Perseverance','kosmos-schirm':'Mars Perseverance','stadt-tor':'Berlin',
    'stadt-fernsehturm':'Berlin','stadt-oberbaum':'Berlin','optik-pendel':'Pendelwelle',
    'dino-track':'Spur', wrench:'Werkzeug',
    rakete:'Rocket', 'game-pad':'Gamepad', 'game-hp':'Herzen', 'game-stick':'Stick',
    'hexe-flug':'Hexenbesen Besenflug fliegende Hexe', 'hexe-mond':'Vollmond Hexenbesen',
    'hexe-besen':'Hexenbesen', 'hexe-rennen':'Hexenbesen', 'hexe-wald':'Hexenbesen',
    'hexe-hut':'Spitzhut', 'hexe-zirkel':'Hexenhut Spitzhut', 'hexe-zauber':'Hexenhut Hase',
    'neujahr-skyline':'Skyline Stadt', 'neujahr-uhr':'23:59 00:00', 'neujahr-countdown':'Countdown 321',
    'neujahr-frohes-neues':'Happy New Year', 'neujahr-sekt':'Champagner Sekt', 'quest-truhe':'Schatztruhe',
    'mil-jet':'Düsenjet Flugzeug', 'mil-panzer':'Tank', 'mil-uboot':'U-Boot Marine',
    'sport-elfmeter':'Fussball Fußball Tor', 'rescue-polizei':'Polizei', 'motor-formel':'F1 Formel 1 Rennauto',
    'rescue-sanitaeter':'Sanitäter Krankenwagen RTW', 'cyber-boot':'Terminal Konsole Programmieren',
    'musik-drums':'Drums Schlagzeug', 'xmas-baum':'Tannenbaum Weihnachtsbaum', 'food-burger':'Hamburger',
    'face-glasses':'Sonnenbrille', 'face-look':'Augen', 'face-cat':'Katze', 'face-alien':'Alien'
  }
  const favorites=new Set()
  let filter=all,onlyFavorites=false,query='',hover=null,observer,scroll=0,results=[],mix=null
  const visible=new Set()
  const normalize=s=>s.toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
  function keywords(a,category){
    const topics=a.topics||[category]
    return [a.name,a.id,...topics,...topics.map(topic=>tags[topic]),aliases[a.id],
      a.frames.length===1?'Standbild':'Animation'].join(' ')
  }
  function matches(a) {
    if(onlyFavorites&&!favorites.has(a.id))return false
    if(filter!==all&&!a.topics.includes(filter))return false
    if(!query)return true
    const normalized=normalize(keywords(a))
    return normalize(query).split(/\s+/).every(term=>normalized.includes(term))
  }
  function stop(){
    if(hover!==null)lastKey=''
    hover=null
    $('stage').classList.remove('inspecting')
    $('artName')?.remove()
  }
  function inspect(i){
    if(hover===i||modal.open)return
    hover=i
    $('stage').classList.add('inspecting')
    if(!$('artName'))$('playbar').insertAdjacentHTML('beforeend','<div id="artName"></div>')
    $('artName').textContent=art[i].name+(art[i].frames.length>1?' · '+art[i].frames.length+' Bilder':' · Standbild')
  }
  function starLabel(a){
    return (favorites.has(a.id)?'Aus Favoriten entfernen':'Als Favorit merken')+' · '+a.name
  }
  function buttonStar(i) {
    const a=art[i]
    return `<button data-a="fav:${i}" class="star" aria-label="${html(starLabel(a))}" aria-pressed="${favorites.has(a.id)}">${ico('fav',16)}</button>`
  }
  function detach(){
    observer?.disconnect();visible.clear();stop()
  }
  function renderResults(reset=true){
    detach()
    const ids=art.map((_,i)=>i).filter(i=>matches(art[i]))
    if(filter===all&&!query) {
      const rank=i=>{const r=spotlight.indexOf(art[i].id);return r<0?100:r}
      ids.sort((a,b)=>rank(a)-rank(b))
    }
    results=ids.map(i=>art[i])
    $('mix').disabled=!ids.length
    const grid=$('results')
    grid.innerHTML=ids.map(i=>{
      const a=art[i],n=a.frames.length
      const showTopic=filter===all||filter===a.category&&a.topics[0]!==filter
      return `<div class="tileWrap"><button class="art" data-a="art:${i}" aria-label="${html(a.name)} · ${html(a.topics.join(', '))} · ${n>1?n+' Bilder':'Standbild'}">
        <canvas id="art${i}" data-index="${i}"></canvas><span>${html(a.name)}</span>${showTopic?'<small>'+html(a.topics[0])+'</small>':''}</button>${buttonStar(i)}</div>`
    }).join('')
    if(!ids.length)grid.innerHTML=`<div class="emptyGallery">${ico(onlyFavorites?'fav':'search',24)}
      <h3>${onlyFavorites&&!favorites.size?'Noch keine Favoriten':'Keine passenden Vorlagen'}</h3>
      <span class="dim">${onlyFavorites&&!favorites.size?'Mit dem Stern am Motiv merkst du dir eine Vorlage.':'Probiere einen anderen Suchbegriff oder zeige alle Motive.'}</span>
      ${textButton('category:Alle','Alle Vorlagen')}</div>`
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        const id=+entry.target.dataset.index
        if(entry.isIntersecting)visible.add(id)
        else visible.delete(id)
      }
    },{root:$('panel'),rootMargin:'90px'})
    for(const canvas of grid.querySelectorAll('canvas'))observer.observe(canvas)
    if(reset)scroll=0
    $('panel').scrollTop=scroll
    $('libraryCount').textContent=ids.length===art.length?art.length+' Vorlagen':ids.length+' von '+art.length
  }
  function open(){
    const cats=[...new Set(art.flatMap(a=>a.topics))].sort((a,b)=>a.localeCompare(b,'de'))
    $('panel').innerHTML=`<div class="filters">
        <div class="selection"><select id="category" aria-label="Thema" class="${cats.includes(filter)?'active':''}">
          <option value="Alle">Alle Themen</option>${cats.map(k=>`<option value="${html(k)}" ${filter===k?'selected':''}>${html(k)}</option>`).join('')}
        </select>${ico('chevron',14)}</div>
        <button id="onlyFavorites" class="secondary" data-a="category:Favoriten" aria-pressed="${onlyFavorites}">${ico('fav',16)}Favoriten</button>
        <div class="spacer"></div><span class="dim" id="libraryCount" role="status"></span>
        <div class="field">${ico('search',16)}<input type="text" id="search" aria-label="Vorlagen suchen" placeholder="Vorlagen suchen" maxlength="60" autocomplete="off" value="${html(query)}">
          <button data-a="clearSearch" class="icon" aria-label="Suche löschen" ${query?'':'hidden'}>${ico('close',13)}</button></div>
      </div><div class="gallery" id="results"></div>`
    $('category').onchange=e=>{
      filter=e.target.value
      e.target.classList.toggle('active',filter!==all)
      renderResults()
    }
    $('search').oninput=e=>{
      query=e.target.value
      document.querySelector('[data-a="clearSearch"]').hidden=!query
      renderResults()
    }
    $('search').onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();clearSearch()}}
    const grid=$('results')
    grid.addEventListener('pointerover',e=>{
      const tile=e.target.closest('.tileWrap')
      if(tile)inspect(+tile.querySelector('canvas').dataset.index)
      else stop()
    })
    grid.addEventListener('pointerleave',stop)
    grid.addEventListener('focusin',e=>{
      if(e.target.matches(':focus-visible')&&e.target.closest('.tileWrap'))
        inspect(+e.target.closest('.tileWrap').querySelector('canvas').dataset.index)
    })
    grid.addEventListener('focusout',stop)
    $('panel').onscroll=()=>{
      if(tab!=='art')return
      scroll=$('panel').scrollTop
      if(!grid.contains(document.activeElement)||!document.activeElement.matches(':focus-visible'))stop()
    }
    renderResults(false)
  }
  function clearSearch(){
    query='';$('search').value='';$('search').focus()
    document.querySelector('[data-a="clearSearch"]').hidden=true;renderResults()
  }
  function category(name){
    onlyFavorites=name==='Favoriten'&&!onlyFavorites
    $('onlyFavorites').setAttribute('aria-pressed',onlyFavorites)
    if(name==='Favoriten')return renderResults()
    filter=all
    $('category').value=all
    $('category').classList.remove('active')
    clearSearch()
  }
  function toggle(i,anchor) {
    const a=art[i],id=a.id
    if(favorites.has(id))favorites.delete(id)
    else favorites.add(id)
    savePreferences()
    if(onlyFavorites){
      const position=anchor===document.activeElement?results.indexOf(a):-1
      renderResults(false)
      if(position>=0){
        const stars=$('results').querySelectorAll('.star')
        const next=stars[Math.min(position,stars.length-1)]||$('onlyFavorites')
        next.focus()
      }
    }else{
      anchor.setAttribute('aria-pressed',favorites.has(id))
      anchor.setAttribute('aria-label',starLabel(a))
    }
  }
  function frameAt(a,time){
    return Math.floor(time*Tempo.fps(a.speed)/1000)%a.frames.length
  }
  function openSets(){
    stop()
    mix=null
    SetGallery.open(tab==='art'?filter:all)
  }
  function previewMix(){
    const {scenes}=mix
    const {size,issue}=LED.compile({...project,items:scenes.map(LED.fromArt)})
    $('setPreview').innerHTML=scenes.map((a,i)=>`<div><canvas></canvas><span>${i+1} · ${html(a.name)}</span>
      <button data-a="pin:${i}" aria-label="${mix.pins.has(i)?'Freigeben':'Festhalten'} · ${html(a.name)}" aria-pressed="${mix.pins.has(i)}">${ico('pin',16)}</button></div>`).join('')
    $('setInfo').textContent=issue||scenes.length+(scenes.length===1?' Motiv · ':' Motive · ')+(size/1024).toLocaleString('de-DE',{maximumFractionDigits:1})+' / 8 KB'+
      (scenes.some(a=>a.id==='neujahr-countdown')?' · Countdown als Schleife':'')
    modal.querySelector('[data-a=loadSet]').disabled=!!issue
    $('reshuffle').disabled=scenes.length===mix.pins.size||results.length<2
  }
  function openMix(){
    if(!results.length)return
    stop()
    const topic=query.trim()||(onlyFavorites&&filter===all?'Favoriten':filter)
    mix={title:topic===all?'Zufallsmix':('Mix · '+topic).slice(0,60),scenes:[],pins:new Set()}
    dialog('Zufallsmix',`<div class="row"><span id="mixSource">${html(topic)} · ${results.length} ${results.length===1?'Vorlage':'Vorlagen'}</span>
      <button id="reshuffle" class="secondary" data-a="shuffle">${ico('shuffle',16)}Neu mischen</button></div>
      <div id="setPreview"></div><div id="setInfo" class="message"></div>
      <p>Pinne Motive an, um sie beim Mischen zu behalten. Laden ersetzt deinen Entwurf. Mit „Rückgängig“ kommst du zurück.</p>`,
      'loadSet','Als Entwurf laden')
    shuffle()
  }
  function shuffle(){
    mix.scenes=shuffleScenes(results,project.h,mix.scenes,mix.pins)
    previewMix()
  }
  function pin(i,anchor){
    if(mix.pins.has(i))mix.pins.delete(i)
    else mix.pins.add(i)
    anchor.setAttribute('aria-pressed',mix.pins.has(i))
    anchor.setAttribute('aria-label',(mix.pins.has(i)?'Freigeben':'Festhalten')+' · '+mix.scenes[i].name)
    $('reshuffle').disabled=mix.pins.size===mix.scenes.length||results.length<2
  }
  function loadSet(){
    const choice=mix?{title:mix.title,items:mix.scenes.map(LED.fromArt)}:SetGallery.selection()
    if(!choice)return
    checkpoint()
    project={...project,...choice}
    modal.close()
    choose(0,true)
    store()
  }
  function paint(time){
    if(modal.open&&$('setResults'))SetGallery.paint(time)
    else if(modal.open)modal.querySelectorAll('#setPreview canvas').forEach((c,i)=>{
      const a=mix.scenes[i],j=frameAt(a,time)
      if(c.dataset.j!=j){mini(c,a.frames[j]);c.dataset.j=j}
    })
    if(modal.open)return null
    for(const i of visible){
      const a=art[i],j=frameAt(a,time),c=$('art'+i)
      if(c&&c.dataset.j!=j){mini(c,a.frames[j]);c.dataset.j=j}
    }
    if(hover===null)return null
    const a=art[hover]
    return a.frames[frameAt(a,time)]
  }
  return {open,openSets,stepSet:SetGallery.step,setCount:badgePlaylists.sets.length,normalize,keywords,openMix,shuffle,pin,loadSet,category,clearSearch,detach,toggle,paint,favorites,
    inspected:()=>hover===null?null:art[hover]}
})()
