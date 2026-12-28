const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const types = {html:'text/html', css:'text/css', js:'text/javascript', svg:'image/svg+xml'}
const files = ['index.html','style.css','network.js','app.js','mark.svg']
const version = () => files.map(f=>fs.statSync(path.join(__dirname,f),{throwIfNoEntry:false})?.mtimeMs).join('-')
const port = Number(process.env.PORT || 4278)
http.createServer((req,res)=>{
  const name = req.url.split('?')[0].slice(1) || 'index.html'
  res.setHeader('Cache-Control','no-store')
  if(name==='version') return res.end(version())
  if(!files.includes(name)) {res.writeHead(404);return res.end()}
  fs.readFile(path.join(__dirname,name),(e,data)=>{
    if(e){res.writeHead(404);return res.end()}
    res.setHeader('Content-Type',types[name.split('.').pop()]+'; charset=utf-8')
    res.end(data)
  })
}).listen(port,'127.0.0.1',()=>console.log('Relay ready at http://127.0.0.1:'+port))

