export function normalize(input) {
  const raw = input.trim()
  let url
  try { url = new URL(raw.includes('://') ? raw : 'http://' + raw) } catch {}
  if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      url.search || url.hash || raw.startsWith('/')) throw Error('Проверьте адрес сервера')
  return url.href.replace(/\/+$/, '')
}
export function filterRecipes(items, query) {
  const key = s => s.toLowerCase().replaceAll('ё','е').trim()
  return items.filter(r => [r.title,...r.ingredients.map(i=>i.name)].some(s=>key(s).includes(key(query))))
}
export function amount(number) {
  return number.toLocaleString('ru-RU',{maximumFractionDigits:number < 0.01 ? 8 : 3})
}
export async function request(base, path='', method='GET', data) {
  let response
  try {
    response = await fetch(base+'/recipes'+path,{
      method, signal:AbortSignal.timeout(8000),
      headers:data ? {'Content-Type':'application/json'} : {},
      body:JSON.stringify(data)
    })
  } catch { throw Error('Нет связи. Проверьте адрес и запуск сервера.') }
  if (response.status === 204) return
  const result = await response.json().catch(()=>null)
  if (!response.ok || !result) throw Error(result?.error || 'Некорректный ответ сервера')
  return result
}
