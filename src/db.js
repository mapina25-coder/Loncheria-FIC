// Persistencia con IndexedDB
const abrir = () => new Promise((ok, error) => {
  const req = indexedDB.open('loncheria', 1)
  req.onupgradeneeded = () => {
    req.result.createObjectStore('usuarios', { keyPath: 'email' })
    req.result.createObjectStore('carritos', { keyPath: 'email' })
    req.result.createObjectStore('mensajes', { autoIncrement: true })
    req.result.createObjectStore('pedidos', { keyPath: 'folio', autoIncrement: true })
  }
  req.onsuccess = () => ok(req.result)
  req.onerror = () => error(req.error)
})

async function operar(tabla, modo, accion) {
  const db = await abrir()
  return new Promise((ok, error) => {
    const req = accion(db.transaction(tabla, modo).objectStore(tabla))
    req.onsuccess = () => ok(req.result)
    req.onerror = () => error(req.error)
  })
}

export const leer = (tabla, clave) => operar(tabla, 'readonly', (s) => s.get(clave))
export const agregar = (tabla, dato) => operar(tabla, 'readwrite', (s) => s.add(dato))
export const guardar = (tabla, dato) => operar(tabla, 'readwrite', (s) => s.put(dato))

// La contraseña nunca se guarda en texto plano: SHA-256 con sal
export async function cifrar(password, sal) {
  const bytes = new TextEncoder().encode(sal + password)
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
export const todos = (tabla) => operar(tabla, 'readonly', (s) => s.getAll())
