'use strict'
// One tooltip for the whole editor, including regenerated controls and dialogs.
;(() => {
  const hints={
    project:'Projekt umbenennen, öffnen, als Kopie sichern oder das aktuelle Motiv als GIF exportieren.',
    rename:'Ändert den Namen des Projekts in diesem Browser.',
    new:'Beginne mit einem leeren Entwurf. Luma fragt vorher nach.',
    newYes:'Ersetzt den Entwurf durch ein leeres Projekt. Das Schild bleibt unverändert.',
    open:'Öffnet eine Luma-Projektdatei als aktuellen Entwurf.',
    save:'Speichert die ganze Playlist als bearbeitbare Projektdatei.',
    history:'Öffnet die zuletzt aus diesem Browser gesendeten Playlists.',
    logSelect:'Zeigt diese Sendung in der Vorschau, ohne den Entwurf zu ändern.',
    logLoad:'Ersetzt deinen Entwurf durch eine Kopie dieser Sendung.',
    clearHistory:'Fragt nach, bevor die Einträge in diesem Browser gelöscht werden.',
    clearLog:'Löscht den lokalen Verlauf endgültig. Entwurf und Schild bleiben erhalten.',
    settings:'USB-Verbindung prüfen, Displaygröße, Farbe und Lichtoptionen einstellen.',
    theme:'Wechselt das Erscheinungsbild von Luma. Die LEDs bleiben unverändert.',
    help:'Öffnet die Anleitung und die wichtigsten Tastenkürzel.',
    usb:'Zeigt den Verbindungsstatus und öffnet die USB-Einstellungen.',
    chooseBadge:'Öffnet die Geräteauswahl des Browsers. Deine Motive bleiben dabei unverändert.',
    send:'Prüft die Playlist vor der Übertragung. Erst nach Bestätigung wird das Schild beschrieben.',
    review:'Prüft die Playlist und zeigt die Zusammenfassung vor der Übertragung.',
    editEmpty:'Öffnet das leere Motiv im Editor.',
    confirmSend:'Ersetzt alle Motive auf dem angeschlossenen Schild durch diese Playlist.',
    gif:'Speichert einen Durchlauf des Motivs als animiertes GIF.',
    color:'Wählt die LED-Farbe für Vorschau und GIF. Die Farbe des Schilds ist fest.',
    prev:'Wählt das vorherige Motiv in der Playlist aus.',
    next:'Wählt das nächste Motiv in der Playlist aus.',
    sync:'Vergleiche die Dauer einer Runde auf dem Schild mit der Vorschau.',
    playlistTempo:'Ändere das Tempo aller Bewegungen im Entwurf. Standbilder bleiben unverändert.',
    applyTempo:'Übernimmt die Tempostufen für die ganze Playlist. Mit „Rückgängig“ machst du das rückgängig.',
    tap:'Drücke diese Taste zu Beginn jeder neuen Runde auf dem Schild.',
    resetSync:'Setzt die Messung im Dialog auf das geschätzte Tempo zurück.',
    saveSync:'Speichert das gemessene Vorschautempo in diesem Browser.',
    add:'Fügt Text, ein leeres Pixelbild oder eine Vorlage zur Playlist hinzu.',
    entry:'Motiv umbenennen, duplizieren, verschieben oder entfernen.',
    newText:'Fügt am Ende der Playlist ein neues Textmotiv ein.',
    blank:'Fügt ein leeres Bild zum Zeichnen auf den LEDs hinzu.',
    name:'Ändert den Namen in der Playlist. Das angezeigte Bild bleibt gleich.',
    renamed:'Übernimmt den eingegebenen Namen.',
    earlier:'Verschiebt das Motiv in der Playlist um einen Platz nach vorn.',
    later:'Verschiebt das Motiv in der Playlist um einen Platz nach hinten.',
    duplicate:'Hängt eine bearbeitbare Kopie des Motivs an die Playlist an.',
    remove:'Entfernt dieses Motiv aus dem Entwurf. Mit „Rückgängig“ holst du es zurück.',
    undo:'Macht die letzte Änderung am Entwurf rückgängig.',
    redo:'Stellt die zuletzt zurückgenommene Änderung wieder her.',
    symbols:'Fügt ein kleines Symbol an der Schreibmarke ein.',
    bold:'Schaltet die dickere Schrift ein oder aus. Breite Texte laufen automatisch.',
    spacing:'Wählt den Abstand zwischen den Buchstaben in LED-Spalten.',
    convert:'Wandelt den Schriftzug samt Effekt in bearbeitbare Pixelbilder um.',
    'layer:1':'Wähle den ersten Effekt. Der zweite wirkt auf die fertigen Bilder des ersten.',
    'layer:2':'Wähle einen zweiten Effekt für den Schriftzug. Der Text bleibt bearbeitbar.',
    swapEffects:'Tauscht die Reihenfolge. Jeder Effekt behält sein Tempo.',
    removeSecond:'Zurück zum ersten Effekt. Text, Schrift und Tempo bleiben erhalten.',
    'tab:art':'Vorlagen suchen, in der Vorschau ansehen und zur Playlist hinzufügen.',
    'tool:pencil':'Ziehe direkt auf den LEDs, um Pixel einzuschalten. Ein Rechtsklick löscht sie.',
    'tool:rubber':'Ziehe über leuchtende LEDs, um einzelne Pixel im aktuellen Bild zu löschen.',
    'tool:line':'Ziehe vom Startpunkt zum Endpunkt, um eine gerade Linie zu zeichnen.',
    'tool:box':'Ziehe von einer Ecke zur gegenüberliegenden, um einen Rahmen zu zeichnen.',
    invert:'Tauscht im aktuellen Einzelbild alle hellen und dunklen Pixel.',
    flip:'Spiegelt das aktuelle Einzelbild von links nach rechts.',
    clear:'Schaltet alle Pixel im aktuellen Einzelbild aus. Das Bild bleibt in der Folge.',
    framePrev:'Tauscht das aktuelle Bild mit dem vorherigen Bild in der Animation.',
    frameNext:'Tauscht das aktuelle Bild mit dem nächsten Bild in der Animation.',
    deleteFrame:'Entfernt das ausgewählte Einzelbild aus der Animation.',
    copyFrame:'Fügt eine Kopie direkt nach dem aktuellen Bild ein.',
    addFrame:'Fügt direkt nach dem aktuellen Bild ein leeres Einzelbild ein.',
    remix:'Probiere Effekte auf der ganzen Animation aus und ändere ihre Bildfolge.',
    saveRemix:'Übernimmt das Ergebnis für alle Einzelbilder. Mit „Rückgängig“ kommst du zurück.',
    sets:'Durchsuche Playlists und Kurzfilme. Erst beim Laden ändert sich dein Entwurf.',
    prevSet:'Zeigt die vorherige Playlist in der Vorschau.',
    nextSet:'Zeigt die nächste Playlist in der Vorschau.',
    random:'Stellt aus den sichtbaren Treffern eine Playlist mit bis zu vier Motiven zusammen.',
    shuffle:'Wählt für alle freien Plätze neue Motive aus. Angeheftete Motive bleiben.',
    loadSet:'Ersetzt deinen Entwurf durch diese Playlist. Mit „Rückgängig“ kommst du zurück.',
    clearSearch:'Entfernt den Suchbegriff und behält die gewählten Filter bei.',
    'category:Alle':'Setzt Suche, Themenauswahl und Favoritenfilter zurück.',
    lightInfo:'Erklärt die tatsächliche Schildstufe und wie das Pixelraster Zwischenwerte annähert.',
    apply:'Übernimmt die Einstellungen. Bei einem kleineren Display können Randpixel entfallen.'
  }
  const fields={
    appearance:['Erscheinungsbild','Hell, dunkel oder automatisch wie das System.'],
    panelSize:['Displaygröße','Wähle die Anzahl der LEDs deines Schilds. USB meldet die Größe nicht.'],
    tint:['Vorschaufarbe',hints.color],
    advancedLight:['Erweiterte Lichtoptionen','Schaltet den Prozentregler und das optionale Pixelraster frei. Ohne diese Option gibt es vier feste Stufen.'],
    brightness:['Helligkeit','Regelt die Vorschau in Einerschritten. Darunter siehst du die tatsächliche Schildstufe.'],
    raster:['Pixelraster','Lässt für Zwischenwerte gezielt LEDs aus. Feine Linien können Lücken bekommen.'],
    font:['Schrift','Wähle „Kompakt“, wenn mehr Buchstaben auf das Schild passen sollen.'],
    text:['Anzeigetext','Schreibe den Text für das Schild. Lange Texte laufen automatisch nach links.'],
    blink:['Blinken','Schaltet das gesamte Motiv abwechselnd ein und aus.'],
    border:['Laufrahmen','Lässt Lichtpunkte am Rand des Schilds um das Motiv laufen.'],
    speed:['Tempo','Stufe 1 ist am langsamsten, Stufe 8 am schnellsten.'],
    tempoOffset:['Playlist-Tempo','Nach links wird die Playlist langsamer, nach rechts schneller. Jede Bewegung bleibt zwischen Stufe 1 und 8.'],
    category:['Alle Themen','Zeigt die Vorlagen zum gewählten Thema. Ein Motiv kann zu mehreren Themen passen.'],
    search:['Vorlagen suchen','Suche nach Motiven und Stichwörtern innerhalb deiner Filter.'],
    setCategory:['Thema auswählen','Grenze die Playlists und Kurzfilme auf ein Thema ein.'],
    setSearch:['Playlists suchen','Suche nach Titeln, Themen oder einzelnen Szenen. Esc leert die Suche.'],
    filmSeek:['Filmposition','Springe mit dem Regler zu einer Stelle im Film.'],
    filmSets:['Kurzfilme','Zeigt nur die Geschichten mit eigens gezeichneten Szenen.'],
    allSets:['Alle Playlists','Zeigt wieder alle fertigen Playlists und Kurzfilme.'],
    preset:['Playlist auswählen','Springe über die alphabetische Liste zu einer anderen Playlist.'],
    ratio:['Dauer einer Runde','Passe das Vorschautempo an, bis eine Runde so lange dauert wie auf dem Schild.'],
    allRates:['Alle Tempostufen','Überträgt den Abgleich auf alle acht Tempostufen dieser Gruppe und ersetzt frühere Messungen.'],
    remember:['Lokal speichern','Merkt sich bis zu zehn erfolgreiche Sendungen in diesem Browser.'],
    name:['Name','Gib einen Namen ein und bestätige mit der Eingabetaste.']
  }
  const keys=shortcuts
  const symbols=['Herz','Herzumriss','Stern','Sternumriss','Smiley','Gefüllter Smiley','Blitz','Note','Noten','Häkchen','Kreuz','Funkeln','Pfeil links','Pfeil oben','Pfeil rechts','Pfeil unten','Raute','Sonne','Punkt','Unendlich','Mond','Krone','Blume','Wolke','Flugzeug','Plus','Fahne','Brief','Tasse','Regenschirm']

  function describe(el){
    const action=el.dataset.a
    if(el.id==='speed'&&el.disabled&&!$('secondSpeed'))return ['Tempo','Ein Standbild hat kein eigenes Tempo.']
    if((el.id==='speed'||el.id==='secondSpeed')&&$('secondSpeed')){
      const name=$(el.id==='speed'?'firstTempo':'secondTempo').textContent
      if(el.disabled)return [name,current().effect==='still'?'Ein Standbild hat kein eigenes Tempo.':'Bei zwei Laufschriften gilt die zweite Richtung samt Tempo.']
      return ['Tempo · '+name,'Stufe 1 ist am langsamsten, Stufe 8 am schnellsten. Der andere Regler bleibt unverändert.']
    }
    if(el.id==='watchSet')return [el.textContent,$('filmPlayer').hidden?
      'Alle vier Szenen nacheinander ansehen, ohne den Entwurf zu ändern.':
      'Wieder alle vier Szenen nebeneinander anzeigen.']
    if(el.id==='filmToggle')return [el.getAttribute('aria-label'),'Pausiere die Filmvorschau oder setze sie an derselben Stelle fort.']
    if(el.id==='filmExpand')return [el.getAttribute('aria-label'),el.getAttribute('aria-expanded')==='true'?
      'Mit Esc kommst du ebenfalls zur Galerie zurück.':'Zeigt die Vorschau über die ganze Breite. Das Tempo bleibt einstellbar.']
    if(el.id==='setFavorites')return ['Favoriten','Mit dem Stern an einer Playlist merkst du sie dir in diesem Browser.']
    if(action==='cancel'&&$('setStage')&&modal.contains(el))return ['Schließen','Zurück zum Editor. Dein Entwurf bleibt unverändert.']
    if(!action)return fields[el.id]
    const [key,arg]=action.split(':')
    const on=el.getAttribute('aria-pressed')==='true'
    let name=el.getAttribute('aria-label')||el.querySelector('b')?.textContent||
      Array.from(el.childNodes).filter(n=>n.nodeName!=='SMALL').map(n=>n.textContent).join('').trim()
    let hint=hints[action]||hints[key],shortcut=keys[key]
    switch(key){
      case 'addFrame':name='Neues Einzelbild';break
      case 'deleteFrame':
        if(current().frames.length===1)hint='Das letzte Bild bleibt erhalten. Mit „Leeren“ löschst du alle Pixel.'
        break
      case 'effect':case 'mix':
        hint=editingSecond&&key==='effect'&&arg==='still'?hints.removeSecond:EffectTips[arg]
        if(el.disabled&&LED.isSequence(arg))hint='Wähle zuerst einen bewegten ersten Effekt.'
        break
      case 'mixPage':case 'effectPage':
        hint=key==='mixPage'?'Zeigt die Remix-Effekte dieser Gruppe.':editingSecond?
          (+arg===groupNames.length?'Ändere die Abspielrichtung oder die Dauer der ersten Animation.':'Wähle in dieser Gruppe den zweiten Effekt aus.'):
          'Zeigt die acht Effekte dieser Gruppe für Text und Standbilder.'
        break
      case 'tab':
        if(arg==='text')hint=current().frames.length?hints.newText:'Schrift, Zeichenabstand und Effekte für den Text bearbeiten.'
        if(arg==='pixel')hint=current().frames.length?'Direkt auf den LEDs zeichnen und die Einzelbilder bearbeiten.':'Wandelt Text nach Bestätigung in Pixel um, die du direkt bearbeiten kannst.'
        break
      case 'symbol':name=symbols[Array.from(el.parentElement.children).indexOf(el)]||arg;hint='Fügt „'+arg+'“ an der Schreibmarke ein.';break
      case 'space':hint='Setzt den Zeichenabstand auf '+arg+' Pixel.';break
      case 'tint':hint='Zeigt Vorschau und GIF in '+arg+'. Die LEDs behalten ihre Farbe.';break
      case 'move':hint='Verschiebt nur das aktuelle Bild um eine LED nach '+({left:'links',right:'rechts',up:'oben',down:'unten'})[arg]+'. Pixel am Rand fallen weg.';break
      case 'frame':hint='Pausiert die Animation und öffnet dieses Einzelbild zum Bearbeiten.';break
      case 'select':name=label(project.items[+arg]);hint='Zum Bearbeiten auswählen oder in der Playlist an eine andere Stelle ziehen.';break
      case 'art':hint='Fügt eine bearbeitbare Kopie zur Playlist hinzu.';break
      case 'fav':hint=on?'Entfernt die Vorlage aus deinen Favoriten in diesem Browser.':'Merkt sich die Vorlage in diesem Browser, ohne sie zur Playlist hinzuzufügen.';break
      case 'category':
        if(arg==='Favoriten')hint=on?'Zeigt auch die übrigen Treffer des aktuellen Themas.':'Zeigt nur deine Favoriten im aktuellen Thema.'
        break
      case 'pin':hint=on?'Gibt diesen Platz für das nächste Mischen frei.':'Behält dieses Motiv beim nächsten Mischen an seinem Platz.';break
      case 'level':hint='Stellt die ganze Playlist auf '+['die niedrigste','die zweite','die dritte','die hellste'][+arg/25-1]+' Helligkeitsstufe.';break
      case 'play':hint=playing?'Hält die Vorschau beim aktuellen Bild an.':'Spielt die Vorschau des ausgewählten Motivs ab.';break
      case 'playAll':hint=playlist?'Hält die laufende Playlist an.':'Spielt alle Motive der Reihe nach ab und beginnt dann von vorn.';break
      case 'expand':
        if(document.body.classList.contains('big')){hint='Zurück zum Editor.';shortcut='Esc'}
        else hint='Blendet den Editor aus und zeigt das Schild im ganzen Fenster.'
        break
      case 'history':if(el.dataset.last?.includes(' · '))hint=el.dataset.last;break
      case 'settings':
        if(el.id==='status')hint='Öffnet den USB-Status und Tipps zur Verbindung.'
        break
      case 'cancel':hint=el.classList.contains('plain')?'Schließt den Dialog ohne Bestätigung.':'Schließt diesen Hinweis.';shortcut='Esc';break
    }
    if(el.disabled)hint=({
      play:'Das ausgewählte Motiv ist ein Standbild. Wähle einen Effekt für eine bewegte Vorschau.',
      review:'Verbinde ein einzelnes unterstütztes Schild per USB.',
      framePrev:'Dies ist bereits das erste Bild.',
      frameNext:'Dies ist bereits das letzte Bild.',
      copyFrame:'Die Animation enthält bereits 123 Bilder.',
      addFrame:'Die Animation enthält bereits 123 Bilder.',
      add:'Alle acht Plätze sind belegt. Entferne zuerst ein Motiv.',
      prev:'Es gibt nur ein Motiv in der Playlist.',next:'Es gibt nur ein Motiv in der Playlist.',
      undo:'Bisher gibt es keine Änderung, die du rückgängig machen kannst.',redo:'Du hast noch keine Änderung zurückgenommen.',
      gif:'Wähle ein Motiv mit sichtbaren Pixeln.',random:'Für diese Auswahl gibt es keine Vorlagen.',
      playlistTempo:'Standbilder haben kein eigenes Tempo.',applyTempo:'Ändere zuerst das Tempo mit dem Regler.',
      shuffle:'Gib einen Platz frei oder wähle mehr Vorlagen aus.',
      saveRemix:$('remixInfo')?.textContent,loadSet:$('setInfo')?.textContent
    })[key]||hint
    return [name,hint,shortcut]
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
    detail.textContent=hint
    keycap.hidden=!shortcut
    keycap.textContent=shortcut||''
    ;(modal.open?modal:document.body).append(tip)
    el.setAttribute('aria-describedby',tip.id)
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
    const el=node?.closest?.('[data-a],input,select,label,#setStage button,#filmTools button,#setFilters button')
    return el?.control||el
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
