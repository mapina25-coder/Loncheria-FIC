export default function Inventario({ productos }) {
  return (
    <section>
      <p className="ceja">Disponibilidad de hoy</p>
      <h2>Inventario</h2>
      <div className="panel">
        {productos.map((p) => (
          <div className="par" key={p.id}>
            <span>{p.nombre} <small>{p.categoria}</small></span>
            <b className={p.stock ? 'si' : 'no'}>{p.stock ? `${p.stock} disponibles` : 'Agotado'}</b>
          </div>
        ))}
      </div>
    </section>
  )
}
