import { useState } from 'react'

export function Foto({ id }) {
  const [falla, setFalla] = useState(false)
  if (falla) return <div className="foto">Foto del producto</div>
  return <img className="foto" alt="" src={`${import.meta.env.BASE_URL}img/${id}.jpg`} onError={() => setFalla(true)} />
}

export default function Catalogo({ productos, agregar, consultar }) {
  const [texto, setTexto] = useState('')
  const [cat, setCat] = useState('Todos')
  const [detalle, setDetalle] = useState(null)
  const visibles = productos.filter((p) => (cat === 'Todos' || p.categoria === cat) &&
    p.nombre.toLowerCase().includes(texto.trim().toLowerCase()))
  return (
    <section>
      <p className="ceja">Nuestro menú</p>
      <h2>Catálogo</h2>
      <div className="barra">
        <input type="search" placeholder="Buscar producto..." aria-label="Buscar producto" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <div>{['Todos', ...new Set(productos.map((p) => p.categoria))].map((c) =>
          <button key={c} className={c === cat ? 'chip activo' : 'chip'} onClick={() => setCat(c)}>{c}</button>)}</div>
      </div>
      {!visibles.length && <p>No encontramos productos. Prueba otro nombre o categoría.</p>}
      <div className="rejilla">
        {visibles.map((p) => (
          <article key={p.id}>
            <Foto id={p.id} />
            <div className="info">
              <span className="ceja">{p.categoria}</span>
              <h3>{p.nombre}</h3>
              <strong>${p.precio}</strong>
              <div className="acciones">
                <button onClick={() => setDetalle(p)}>Ver detalles</button>
                <button className="primario" disabled={!p.stock} onClick={() => agregar(p)}>{p.stock ? 'Agregar' : 'Agotado'}</button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {detalle && (
        <div className="fondo" onClick={() => setDetalle(null)}>
          <div className="panel modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h3>{detalle.nombre}</h3>
            <dl>{Object.entries(detalle.detalles).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <button className="primario" onClick={() => consultar(detalle)}>Pedir información</button>
            <button onClick={() => setDetalle(null)}>Cerrar</button>
          </div>
        </div>
      )}
    </section>
  )
}
