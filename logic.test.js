import test from 'node:test'
import assert from 'node:assert/strict'
import {normalize,filterRecipes,amount,request} from './src/logic.js'

test('server address',()=>{
  assert.equal(normalize(' localhost:3000/ '),'http://localhost:3000')
  assert.equal(normalize('https://example.com/api/'),'https://example.com/api')
  for (const v of ['','ftp://example.org','http://a:b@host','http://host?q=a']) assert.throws(()=>normalize(v))
})
test('Russian search by title and ingredient',()=>{
  const items = [{title:'Борщ',ingredients:[{name:'Свёкла'}]}]
  for (const q of [' бор','СВЕКЛА','']) assert.deepEqual(filterRecipes(items,q),items)
  assert.deepEqual(filterRecipes(items,'сыр'),[])
})
test('fraction display',()=>{
  assert.equal(amount(1/3),'0,333')
  assert.equal(amount(.00001),'0,00001')
})
test('API validation error',async t=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json({error:'Введите название'},{status:400}))
  await assert.rejects(request('http://localhost:3000','','POST',{}),/Введите название/)
})
