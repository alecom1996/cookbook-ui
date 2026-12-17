import {mkdirSync,copyFileSync} from 'node:fs'
mkdirSync('dist',{recursive:true})
for (const file of ['index.html','style.css','app.js','logic.js'])
  copyFileSync('src/'+file,'dist/'+file)
