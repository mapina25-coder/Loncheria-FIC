import { toast } from 'react-toastify'
import { agregar } from '../db'

export default function Contacto({ producto, usuario }) {
  async function enviar(e) {
    e.preventDefault()
    const form = e.target
    const datos = Object.fromEntries(new FormData(form))
    if (Object.values(datos).some((v) => !v.trim())) return toast.error('Todos los campos son obligatorios')
    await agregar('mensajes', datos)
    toast.success('Tu mensaje se envió correctamente')
    form.reset()
  }
  return (
    <form className="panel form" onSubmit={enviar}>
      <h2>Contacto</h2>
      <label>Nombre<input name="nombre" defaultValue={usuario?.nombre} required /></label>
      <label>Correo<input name="email" type="email" defaultValue={usuario?.email} required /></label>
      <label>Mensaje<textarea name="mensaje" rows="4" required
        defaultValue={producto ? `Hola, quiero más información sobre: ${producto.nombre}.` : ''} /></label>
      <button className="primario">Enviar mensaje</button>
    </form>
  )
}
