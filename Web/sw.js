'use strict'
// build.py replaces the local revision with a digest of all deployed assets.
const scope = self.registration.scope
const prefix = 'luma-web-' + scope + '-'
const version = prefix + 'local-4'
const index = new URL('index.html',scope).href

self.addEventListener('install', event => event.waitUntil((async () => {
  const page = await fetch(index,{cache:'reload'})
  if(!page.ok)throw Error('Missing Luma editor')
  const html = await page.clone().text()
  const files = new Set(['luma-512.png','40C3.luma.json'])
  for(const [,name] of html.matchAll(/(?:src|href)="([\w.-]+\.(?:js|css|png|webmanifest))"/g))files.add(name)
  const cache = await caches.open(version)
  await cache.addAll([...files].map(name=>new Request(new URL(name,scope),{cache:'reload'})))
  await cache.put(index,page)
})()))

self.addEventListener('activate', event => event.waitUntil((async () => {
  const old = (await caches.keys()).filter(key=>key.startsWith(prefix)&&key!==version)
  await Promise.all(old.map(key=>caches.delete(key)))
  await self.clients.claim()
})()))

self.addEventListener('fetch', event => {
  const req = event.request
  if(req.method!=='GET'||!req.url.startsWith(scope))return
  const path = req.url.split('?')[0]
  event.respondWith(caches.open(version).then(cache=>cache.match(path===scope?index:path))
    .then(hit=>hit || fetch(req)))
})
