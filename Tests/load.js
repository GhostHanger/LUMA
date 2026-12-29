// Follow the app's script order so a missing pack fails the tests on both sizes.
const fs = require('node:fs')
const path = require('node:path')
const root = path.join(__dirname, '../Web')
const html = fs.readFileSync(path.join(root,'index.html'),'utf8')
for (const [,file] of html.matchAll(/<script defer src="([a-z]+\.js)">/g)) {
  require(path.join(root,file))
  if (file==='engine.js')break
}
