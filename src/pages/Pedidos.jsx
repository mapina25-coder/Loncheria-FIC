import { useEffect, useState } from 'react'

const PASOS = ['Recibido', 'En preparación', 'Listo para recoger']
// Simulación para la demo: en preparación a los 30 s y listo a los 2 min
export const estado = (fecha, ahora) => (ahora - fecha > 120000 ? 2 : ahora - fecha > 30000 ? 1 : 0)

export default function Pedidos({ pedidos }) {
  const [ahora, setAhora] = useState(Date.now)
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 5000)
    return () => clearInterval(t)
  }, [])
  return (
    <section>
      <p className="ceja">Seguimiento en tiempo real</p>
      <h2>Pedidos en curso</h2>
      {!pedidos.length && <p>Aún no tienes pedidos. Inicia sesión y confirma tu carrito.</p>}
      {pedidos.map((p) => {
        const e = estado(p.fecha, ahora)
        return (
          <article className={`panel ${e === 2 ? 'listo' : ''}`} key={p.folio}>
            <div className="par"><h3>#FIC-{String(p.folio).padStart(4, '0')}</h3><span className="insignia">{PASOS[e]}</span></div>
            {p.productos.map((x) => <div key={x.nombre}>{x.n} × {x.nombre} {x.nota && <small>({x.nota})</small>}</div>)}
            <b>Total: ${p.total}</b>
            <small>{e === 2 ? 'Muestra tu folio en el mostrador' : 'Tiempo estimado: ~2 min'}</small>
            <ol className="pasos">{PASOS.map((t, i) => <li key={t} className={i <= e ? 'hecho' : ''}>{t}</li>)}</ol>
          </article>
        )
      })}
    </section>
  )
}
