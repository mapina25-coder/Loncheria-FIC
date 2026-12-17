import { useEffect, useState } from 'react'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { leer, guardar, agregar as insertar, todos } from './db'
import Catalogo from './pages/Catalogo'
import Inventario from './pages/Inventario'
import Carrito from './pages/Carrito'
import Pedidos from './pages/Pedidos'
import Contacto from './pages/Contacto'
import Cuenta from './pages/Cuenta'
import './App.css'

export default function App() {
  const [vista, setVista] = useState('inicio')
  const [productos, setProductos] = useState([])
  const [usuario, setUsuario] = useState(() => JSON.parse(localStorage.getItem('sesion')))
  const [items, setItems] = useState({})
  const [pedidos, setPedidos] = useState([])
  const [consulta, setConsulta] = useState(null)
  const clave = usuario?.email ?? 'invitado'

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}productos.json`).then((r) => r.json()).then(setProductos)
      .catch(() => toast.error('No se pudo cargar el menú. Recarga la página.'))
  }, [])

  useEffect(() => {
    leer('carritos', clave).then((c) => setItems(c?.items ?? {}))
    todos('pedidos').then((l) => setPedidos(l.filter((p) => p.email === clave).reverse()))
  }, [clave])

  const ir = (v) => { setConsulta(null); setVista(v); window.scrollTo(0, 0) }

  function guardarCarrito(nuevo) {
    setItems(nuevo)
    guardar('carritos', { email: clave, items: nuevo })
  }

  function cambiar(id, cambio) {
    if (id === null) return guardarCarrito({})
    const nuevo = { ...items }
    if (cambio === null) delete nuevo[id]
    else nuevo[id] = { ...nuevo[id], ...cambio }
    guardarCarrito(nuevo)
  }

  function agregar(p) {
    const actual = items[p.id] ?? { n: 0, nota: '' }
    if (actual.n >= p.stock) return toast.error('No hay más piezas disponibles')
    cambiar(p.id, { ...actual, n: actual.n + 1 })
    toast.success('Agregado al carrito')
  }

  async function confirmar(filas, total) {
    if (!usuario) { toast.info('Inicia sesión para confirmar tu pedido'); return ir('login') }
    const pedido = { email: clave, fecha: Date.now(), total, productos: filas.map((p) => ({ nombre: p.nombre, ...items[p.id] })) }
    const folio = await insertar('pedidos', pedido)
    setPedidos([{ ...pedido, folio }, ...pedidos])
    guardarCarrito({})
    toast.success('Pedido confirmado')
    ir('pedidos')
  }

  async function entrar(u) {
    // El carrito armado como invitado pasa a la cuenta
    if (Object.keys(items).length) {
      await guardar('carritos', { email: u.email, items })
      await guardar('carritos', { email: 'invitado', items: {} })
    }
    localStorage.setItem('sesion', JSON.stringify(u))
    setUsuario(u)
    ir('inicio')
  }

  const salir = () => { localStorage.removeItem('sesion'); setUsuario(null); ir('inicio') }
  const piezas = Object.values(items).reduce((s, x) => s + x.n, 0)
  const enlace = (v, texto) => <button className={vista === v ? 'nav activo' : 'nav'} onClick={() => ir(v)}>{texto}</button>
  const tarjetas = [
    ['catalogo', 'Hacer pedido', 'Elige tus productos favoritos y personaliza tu orden.', 'Explorar catálogo'],
    ['pedidos', 'Pedidos en curso', 'Consulta el avance de tus pedidos.', 'Ver mis pedidos'],
    ['inventario', 'Ver inventario', 'Revisa qué productos están disponibles hoy.', 'Ver disponibilidad'],
  ]
  const hora = new Date().getHours()

  return (
    <>
      <header>
        <button className="nav marca" onClick={() => ir('inicio')}><span>FIC</span> Lonchería FIC</button>
        <nav>{enlace('inicio', 'Inicio')}{enlace('inventario', 'Ver inventario')}{enlace('pedidos', 'Pedidos en curso')}{enlace('contacto', 'Contacto')}</nav>
        <div className="acciones">
          {usuario ? <button onClick={salir}>Salir</button> : <>
            <button onClick={() => ir('login')}>Iniciar sesión</button>
            <button className="primario" onClick={() => ir('registro')}>Registrarse</button>
          </>}
          <button onClick={() => ir('carrito')} aria-label={`Carrito, ${piezas} productos`}>🛒 {piezas}</button>
        </div>
      </header>
      <main>
        {vista === 'inicio' && (
          <div className="portada">
            <p className="ceja">Pedidos para recoger</p>
            <h1>Pide en la lonchería y recógelo cuando esté listo</h1>
            <p>{hora >= 7 && hora < 19 ? '🟢 Abierto ahora' : '🔴 Cerrado'} · 7:00 a. m. a 7:00 p. m.</p>
            <div className="tarjetas">
              {tarjetas.map(([v, t, d, b], i) => (
                <div className="panel" key={v}>
                  <h3>{t}<em>0{i + 1}</em></h3>
                  <p>{d}</p>
                  <button className={i ? '' : 'primario'} onClick={() => ir(v)}>{b} →</button>
                </div>
              ))}
            </div>
          </div>
        )}
        {vista === 'catalogo' && <Catalogo productos={productos} agregar={agregar}
          consultar={(p) => { setConsulta(p); setVista('contacto') }} />}
        {vista === 'inventario' && <Inventario productos={productos} />}
        {vista === 'carrito' && <Carrito items={items} productos={productos} cambiar={cambiar} confirmar={confirmar} ir={ir} />}
        {vista === 'pedidos' && <Pedidos pedidos={usuario ? pedidos : []} />}
        {vista === 'contacto' && <Contacto producto={consulta} usuario={usuario} />}
        {(vista === 'login' || vista === 'registro') && <Cuenta registro={vista === 'registro'} ir={ir} entrar={entrar} />}
      </main>
      <ToastContainer position="bottom-right" autoClose={2500} />
    </>
  )
}
