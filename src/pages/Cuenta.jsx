import { toast } from 'react-toastify'
import { agregar, leer, cifrar } from '../db'

export default function Cuenta({ registro, ir, entrar }) {
  async function enviar(e) {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.target))
    const email = d.email.trim().toLowerCase()
    if (registro) {
      if (!d.nombre.trim()) return toast.error('Escribe tu nombre')
      if (await leer('usuarios', email)) return toast.error('Ese correo ya está registrado')
      const sal = crypto.randomUUID()
      await agregar('usuarios', { email, nombre: d.nombre.trim(), sal, password: await cifrar(d.password, sal) })
      toast.success('Registro exitoso')
      ir('login')
    } else {
      const u = await leer('usuarios', email)
      if (!u || u.password !== (await cifrar(d.password, u.sal))) return toast.error('Usuario o contraseña inválidos')
      entrar({ email, nombre: u.nombre })
    }
  }
  return (
    <form className="panel form" onSubmit={enviar} key={String(registro)}>
      <h2>{registro ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
      {registro && <label>Nombre<input name="nombre" required /></label>}
      <label>Correo<input name="email" type="email" required /></label>
      <label>Contraseña<input name="password" type="password" minLength="6" required /></label>
      <button className="primario">{registro ? 'Registrarse' : 'Entrar'}</button>
    </form>
  )
}
