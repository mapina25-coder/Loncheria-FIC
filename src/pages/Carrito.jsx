import { Foto } from './Catalogo'

export default function Carrito({ items, productos, cambiar, confirmar, ir }) {
  const filas = productos.filter((p) => items[p.id])
  const piezas = filas.reduce((s, p) => s + items[p.id].n, 0)
  const total = filas.reduce((s, p) => s + p.precio * items[p.id].n, 0)
  return (
    <section>
      <p className="ceja">Revisa tu orden</p>
      <h2>Tu carrito</h2>
      {!filas.length ? <p>Tu carrito está vacío.</p> : (
        <div className="columnas">
          <div>
            {filas.map((p) => {
              const { n, nota } = items[p.id]
              return (
                <div className="panel fila" key={p.id}>
                  <Foto id={p.id} />
                  <div className="crece">
                    <span className="ceja">{p.categoria}</span>
                    <h3>{p.nombre}</h3>
                    <small>${p.precio} c/u</small>
                    <label>Nota<input value={nota} onChange={(e) => cambiar(p.id, { nota: e.target.value })} /></label>
                  </div>
                  <div className="lado">
                    <div>
                      <button aria-label="Quitar uno" disabled={n <= 1} onClick={() => cambiar(p.id, { n: n - 1 })}>−</button>
                      <b> {n} </b>
                      <button aria-label="Agregar uno" disabled={n >= p.stock} onClick={() => cambiar(p.id, { n: n + 1 })}>+</button>
                    </div>
                    <strong>${p.precio * n}</strong>
                    <button className="link" onClick={() => cambiar(p.id, null)}>Quitar</button>
                  </div>
                </div>
              )
            })}
          </div>
          <aside className="panel">
            <h3>Resumen del pedido</h3>
            <p className="par"><span>Número de productos</span><b>{piezas}</b></p>
            <p className="par total"><span>Total</span><b>${total}</b></p>
            <small>Pago al recoger en la lonchería.</small>
            <button className="primario" onClick={() => confirmar(filas, total)}>Confirmar pedido</button>
            <button onClick={() => cambiar(null)}>Cancelar pedido</button>
          </aside>
        </div>
      )}
      <button className="link" onClick={() => ir('catalogo')}>← Seguir agregando productos</button>
    </section>
  )
}
