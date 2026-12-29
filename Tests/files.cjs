'use strict'
const assert=require('node:assert/strict')
const {resolveObjectURL}=require('node:buffer')

// Keep all files, downloads and storage in memory.
const events=[],downloads=[],storage=new Map()
let picker,blocked=false
global.window={lumaEvent:(event,value)=>events.push([event,value])}
global.document={
  body:{append(){}},
  createElement:tag=>({
    remove(){this.removed=true},
    click(){
      if(tag==='input')picker=this
      else downloads.push([this.download,resolveObjectURL(this.href)])
    }
  })
}
// In newer Node versions localStorage is a read-only global getter.
Object.defineProperty(global,'localStorage',{configurable:true,value:{
  getItem(key){
    if(blocked)throw Error('Storage disabled')
    return storage.get(key)??null
  },
  setItem(key,value){
    if(blocked)throw Error('Quota exceeded')
    storage.set(key,String(value))
  },
  removeItem:key=>storage.delete(key)
}})
global.setTimeout=callback=>callback()
global.LumaGIF={encode:payload=>new Uint8Array(payload.testBytes)}
require('../Web/browser-files.js')
const {handle,record}=LumaFiles
const last=()=>events.at(-1)
const history=()=>last()[1]
const text='{"title":"Grüße ♥"}'
const preferences='{"appearance":"dark"}'

handle('ready')
assert.deepEqual(last(),['history',{enabled:true,entries:[]}])
handle('preferences',{text:preferences})
handle('store',{text,storeId:12})
assert.deepEqual(last(),['stored',12])
handle('ready')
assert.deepEqual(events.slice(-3,-1),[['preferences',preferences],['load',text]])

storage.set('luma','{broken')
handle('draftFailed')
assert.equal(last()[0],'error')
handle('store',{text,storeId:13})
assert.equal(storage.get('luma'),text)
assert.ok([...storage].some(([key,value])=>key.startsWith('lumaBackup-')&&value==='{broken'))

for(let i=0;i<13;i++)assert.equal(record(String(i)),true)
assert.equal(history().entries.length,10)
assert.equal(history().entries.at(-1).text,'3')
record('8')
assert.equal(history().entries[0].text,'8')
assert.equal(new Set(history().entries.map(e=>e.text)).size,10)
handle('keepLog',{enabled:false})
assert.equal(history().enabled,false)
assert.equal(record('skipped'),true)
handle('keepLog',{enabled:true})
assert.equal(history().entries[0].text,'8')
storage.set('lumaHistory','invalid')
handle('ready')
assert.equal(history().unreadable,true)
assert.equal(record('9'),false)
assert.equal(storage.get('lumaHistory'),'invalid')
handle('clearLog')
assert.deepEqual(history().entries,[])

blocked=true
handle('store',{text:'new',storeId:14})
assert.equal(last()[0],'storeError')
assert.equal(storage.get('luma'),text)
handle('ready')
assert.equal(events.at(-2)[0],'storeError')
assert.equal(record(text),false)
blocked=false

async function openFile(data){
  handle('open')
  picker.files=[new Blob([data])]
  await picker.onchange()
  assert.ok(picker.removed)
}
async function checkFiles(){
  const max='ä'.repeat(524_288)
  await openFile('\ufeff'+text)
  assert.deepEqual(last(),['open',text])
  await openFile(max)
  assert.deepEqual(last(),['open',max])
  await openFile(max+'x')
  assert.equal(last()[0],'error')
  await openFile(new Uint8Array([0xff,0x80]))
  assert.equal(last()[0],'error')

  handle('save',{title:'Übergroß',text:max+'x'})
  assert.equal(last()[0],'error')
  assert.equal(downloads.length,0)
  handle('save',{title:'.Licht/Tag:1',text})
  assert.deepEqual(last(),['saved',true])
  assert.equal(downloads[0][0],'Licht-Tag-1.luma.json')
  assert.equal(await downloads[0][1].text(),text)
  handle('gif',{title:' ... ',testBytes:[71,73,70]})
  assert.deepEqual(last(),['gifSaved',true])
  assert.equal(downloads[1][0],'Luma.gif')
  assert.equal(downloads[1][1].type,'image/gif')
  assert.equal(await downloads[1][1].text(),'GIF')
  console.log('Browser-Speicher, Projektdateien, Verlauf und Downloads geprüft')
}
checkFiles().catch(error=>{console.error(error);process.exitCode=1})
