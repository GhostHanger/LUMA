const test = require('node:test')
const assert = require('node:assert/strict')
require('./load.js')

const {sets} = badgePlaylists
for (const w of [44,48]) {
  const h=w/4, gallery=makeArt(w,h)
  const byID=new Map(gallery.map(a=>[a.id,a]))
  test(w+' columns: all playlists fit and show four distinct scenes', () => {
    assert.equal(sets.length,119)
    assert.equal(new Set(sets.map(([,title])=>title)).size,sets.length)
    const subjects=new Set(gallery.flatMap(a=>a.topics))
    assert.deepEqual(new Set(sets.map(([category])=>category)),subjects)
    const lineups=new Set(), exclusive=new Set(gallery.map(a=>a.frames.join('')))
    for (const [category,title,source] of sets) {
      const film=typeof source==='function'
      const scenes=film?source(w,h):source.map(id=>byID.get(id))
      assert.equal(scenes.length,4,title)
      for (const a of scenes) {
        assert.ok(a?.name,title)
        if (!film) assert.ok(a.topics.includes(category),title+' · '+a.id)
        else {
          const content=a.frames.join('')
          assert.ok(!exclusive.has(content),title+' repeats another scene')
          exclusive.add(content)
          assert.ok(new Set(a.frames).size>1,a.name)
          assert.ok(a.frames.every(f=>f.includes('1')&&f.includes('0')),a.name)
        }
      }
      const ids=scenes.map(a=>a.id).sort()
      assert.equal(new Set(ids).size,4,title)
      assert.ok(!lineups.has(ids.join(',')),title+' repeats a playlist in another order')
      lineups.add(ids.join(','))
      const project={version:1,w,h,title,color:'Grün',brightness:100,items:scenes.map(LED.fromArt)}
      assert.deepEqual(LED.validate(project),project,title)
      const {issue,size,plans}=LED.compile(project)
      assert.equal(issue,'',title)
      assert.ok(size<=8192,title)
      if (film) {
        assert.equal(plans.reduce((sum,p)=>sum+p.frames.length,0),112,title)
        assert.equal(size,w===44?7488:8128,title)
      }
    }
  })
}
test('the 1.9 themes have two independent playlists each, plus nine original films', () => {
  const additions=sets.slice(39,88)
  const storyboards=additions.filter(([, ,source])=>typeof source==='function')
  const themed=additions.filter(([, ,source])=>Array.isArray(source))
  assert.equal(storyboards.length,9)
  assert.equal(themed.length,40)
  assert.equal(new Set(themed.flatMap(([, ,ids])=>ids)).size,160)
  const art=makeArt(44,11).slice(500)
  for(const category of new Set(art.map(a=>a.category))){
    const items=art.filter(a=>a.category===category)
    assert.equal(items.length,25,category)
    assert.ok(items.every(a=>a.frames.length>1),category)
    const pair=themed.filter(([topic])=>topic===category)
    assert.equal(pair.length,2,category)
    assert.ok(pair.every(([, ,ids])=>ids.every(id=>items.some(a=>a.id===id))),category)
  }
})

test('all 30 premieres are distinct, deterministic short films on both badges',()=>{
  const {premieres}=badgePlaylists
  assert.deepEqual(premieres.map(([label,rows])=>[label,rows.length]),[
    ['40C3',6],['Gaming',8],['Komödien',8],['Zeitreisen',8]
  ])
  const additions=premieres.flatMap(([,rows])=>rows)
  assert.deepEqual(additions,sets.slice(88,118))
  assert.equal(sets.filter(([, ,source])=>typeof source==='function').length,41)
})

test('all films keep their timing, visible movement and distinct shots on both sizes',()=>{
  const ids=new Set(), framesBySize=[new Set(),new Set()]
  for(const [category,title,source] of sets){
    if(typeof source!=='function')continue
    const small=source(44,11), large=source(48,12)
    const details=a=>a.map(({id,name,speed,frames})=>[id,name,speed,frames.length])
    assert.deepEqual(details(small),details(large),title)
    for(const a of small){
      assert.ok(!ids.has(a.id),a.id)
      ids.add(a.id)
      assert.equal(a.category,category,a.name)
    }
    for(const [n,clips] of [small,large].entries()){
      const w=n?48:44
      assert.deepEqual(clips,source(w,w/4),title)
      for(const a of clips){
        if(source!==serpentStory)assert.equal(a.frames.length,28,a.name)
        assert.ok(Number.isInteger(a.speed)&&a.speed>=1&&a.speed<=8,a.name)
        let held=1
        for(let i=1;i<a.frames.length;i++){
          held=a.frames[i]===a.frames[i-1]?held+1:1
          assert.ok(held<=Tempo.fps(a.speed),a.id+' stalls')
        }
        // Reversing, looping or changing the tempo of one scene doesn't
        // count as a new storyboard.
        const frames=[...new Set(a.frames)].sort()
        assert.ok(frames.length>=8,a.name)
        const signature=frames.join('')
        assert.ok(!framesBySize[n].has(signature),a.name)
        framesBySize[n].add(signature)
      }
    }
  }
  assert.equal(ids.size,164)
})
