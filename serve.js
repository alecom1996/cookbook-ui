import './build.js'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const types = new Map([['index.html','text/html'],['style.css','text/css'],['app.js','text/javascript'],['logic.js','text/javascript']])
createServer((req,res)=>{
  const file = req.url.slice(1).split('?')[0] || 'index.html'
  if (!types.has(file)) return res.writeHead(404).end()
  res.setHeader('Content-Type',types.get(file)+'; charset=utf-8')
  res.end(readFileSync('dist/'+file))
}).listen(5173,'127.0.0.1',()=>console.log('http://127.0.0.1:5173'))
