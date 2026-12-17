import {normalize, filterRecipes, amount, request} from './logic.js'

const $ = id => document.getElementById(id)
const make = (tag, text, cls='') => {
  const el = document.createElement(tag)
  el.textContent = text
  el.className = cls
  return el
}
function button(text, handler, cls) {
  const b = make('button',text,cls)
  b.type = 'button'
  b.onclick = handler
  return b
}
let base = localStorage.getItem('server'), items = [], current, version = 0, editing
const showConnection = () => $('connection').showModal()
$('server').onclick = showConnection
for (const b of document.querySelectorAll('.cancel')) b.onclick = () => b.closest('dialog').close()
async function connect(e) {
  e?.preventDefault()
  $('warning').textContent = 'Подключаемся…'
  const submit = $('connect').querySelector('.primary')
  submit.disabled = true
  try {
    const url = normalize($('address').value)
    const data = await request(url)
    if (!Array.isArray(data) || data.some(r=>!r?.title || !Array.isArray(r.ingredients)))
      throw Error('По этому адресу нет кулинарной книги')
    localStorage.setItem('server',url)
    base = url
    items = data
    $('address').value = url
    $('server').textContent = new URL(url).host
    $('warning').textContent = ''
    $('connection').close()
    $('search').value = ''
    select(items[0])
  } catch (err) { $('warning').textContent = err.message; showConnection() }
  finally { submit.disabled = false }
}
$('connect').onsubmit = connect
function list() {
  $('total').textContent = items.length
  const results = filterRecipes(items,$('search').value)
  $('list').replaceChildren(...results.map(r=>{
    const b = button(r.title,()=>select(r),r===current?'active':'')
    b.append(make('small',' →'))
    return b
  }))
  if (!results.length) $('list').textContent = items.length?'Ничего не найдено':'Здесь пока пусто'
}
$('search').oninput = list
function select(recipe) {
  version++
  current = recipe
  $('error').textContent = ''
  list()
  $('detail').replaceChildren()
  if (recipe) render(recipe)
  else $('detail').append(make('h2','Добавьте первый рецепт'))
}
function render(recipe) {
  const actions = make('div','','actions')
  actions.append(button('Изменить',()=>openEditor(current)),button('Удалить',remove))
  const controls = make('div','','controls')
  const n = recipe.servings
  const minus = button('−',()=>scale(n-1)), plus = button('+',()=>scale(n+1))
  minus.disabled = n===1
  plus.disabled = n===100
  controls.append(make('b','Порции'),minus,make('strong',n),plus)
  const top = make('div','','top')
  top.append(make('h2','Ингредиенты'),controls)
  const ul = make('ul','')
  for (const i of recipe.ingredients) {
    const li = make('li','')
    li.append(make('span',i.name),make('b',amount(i.amount)+' '+i.unit))
    ul.append(li)
  }
  const steps = recipe.instructions.split(/\n+/).filter(s=>s.trim()).map((s,i)=>{
    const p = make('p','')
    p.append(make('b',i+1),make('span',s))
    return p
  })
  $('detail').replaceChildren(actions,make('h1',recipe.title),top,ul,make('h2','Приготовление'),...steps)
}
async function scale(n) {
  const token = ++version
  $('error').textContent = ''
  $('detail').querySelectorAll('.controls button').forEach(b=>b.disabled=true)
  try {
    const result = await request(base,'/'+current.id+'?servings='+n)
    if (version===token) render(result)
  } catch (err) {
    if (version===token) { $('error').textContent=err.message; render(current) }
  }
}
async function remove() {
  const target = current
  if (!confirm('Удалить «'+target.title+'»?')) return
  const url = base
  try {
    await request(url,'/'+target.id,'DELETE')
    if (url!==base) return
    items = items.filter(r=>r.id!==target.id)
    select(current===target?items[0]:current)
  } catch (err) { $('error').textContent = err.message }
}
function row(item={}) {
  const div = make('div','','row')
  for (const [key,label,max] of [['name','Продукт',80],['amount','Кол-во',1000000],['unit','Ед.',20]]) {
    const input = document.createElement('input')
    input.required = true
    input.placeholder = label
    input.setAttribute('aria-label',label)
    input.value = item[key] ?? ''
    if (key==='amount') Object.assign(input,{type:'number',min:0.001,max,step:'any'})
    else input.maxLength = max
    div.append(input)
  }
  div.append(button('×',()=>div.remove()))
  $('rows').append(div)
}
$('add').onclick = ()=>row()
$('create').onclick = ()=>openEditor()
function openEditor(r) {
  if (!base) return showConnection()
  editing = r
  $('heading').textContent = r?'Изменить рецепт':'Новый рецепт'
  $('title').value = r?.title ?? ''
  $('count').value = r?.servings ?? 2
  $('steps').value = r?.instructions ?? ''
  $('problem').textContent = ''
  $('rows').replaceChildren()
  ;(r?.ingredients ?? [{}]).forEach(row)
  $('editor').showModal()
}
$('edit').onsubmit = async e=>{
  e.preventDefault()
  const ingredients = [...$('rows').children].map(div=>{
    const [name,amount,unit] = div.children
    return {name:name.value,amount:+amount.value,unit:unit.value}
  })
  const data = {title:$('title').value,servings:+$('count').value,instructions:$('steps').value,ingredients}
  const submit = $('edit').querySelector('.primary')
  submit.disabled = true
  try {
    const result = await request(base,editing?'/'+editing.id:'',editing?'PUT':'POST',data)
    if (editing) items = items.map(r=>r.id===result.id?result:r)
    else items.push(result)
    $('editor').close()
    $('search').value = ''
    select(result)
  } catch (err) { $('problem').textContent = err.message }
  finally { submit.disabled = false }
}
if (base) { $('address').value = base; connect() }
else showConnection()
