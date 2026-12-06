import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../api/client'
import useBodyClass from '../hooks/useBodyClass'

export default function Registro() {
  useBodyClass('auth')

  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ nombre: '', correo: '', telefono: '', contrasena: '', confirmar: '' })
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' })
  const [cargando, setCargando] = useState(false)

  function onChange(e) { setForm(f => ({ ...f, [e.target.name]: e.target.value })) }

  async function onSubmit(e) {
    e.preventDefault()
    const { nombre, correo, telefono, contrasena, confirmar } = form
    if (!nombre.trim() || !correo.trim() || !contrasena || !confirmar) { setMensaje({ texto: 'Todos los campos son obligatorios.', tipo: 'error' }); return }
    if (contrasena.length < 8) { setMensaje({ texto: 'La contraseña debe tener al menos 8 caracteres.', tipo: 'error' }); return }
    if (contrasena !== confirmar) { setMensaje({ texto: 'Las contraseñas no coinciden.', tipo: 'error' }); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) { setMensaje({ texto: 'Ingresa un correo electrónico válido.', tipo: 'error' }); return }

    setCargando(true)
    setMensaje({ texto: 'Creando tu cuenta...', tipo: 'exito' })
    try {
      const usuario = await api.registro({ nombre: nombre.trim(), correo: correo.trim(), telefono: telefono.trim(), contrasena })
      login(usuario)
      setMensaje({ texto: 'Cuenta creada con éxito. Redirigiendo...', tipo: 'exito' })
      setTimeout(() => navigate('/'), 900)
    } catch (err) {
      const msg = err.name === 'TypeError' ? 'No se pudo conectar con la API (http://localhost:8080). Enciende el backend.' : err.message
      setMensaje({ texto: msg, tipo: 'error' })
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="contenido_principal">
      <header className="topbar topbar-simple">
        <nav className="topbar-nav">
          <ul>
            <li><Link to="/">Inicio</Link></li>
            <li><Link to="/sobre-nosotros">Sobre Nosotros</Link></li>
            <li><Link to="/contacto">Contacto</Link></li>
          </ul>
        </nav>
      </header>

      <section className="formulario">
        <h1>Crear cuenta</h1>
        <p className="subtitulo">Únete a Renaciente y descubre el arte de vestir la historia</p>

        {mensaje.texto && <div className={`mensaje ${mensaje.tipo}`} style={{display:'block'}}>{mensaje.texto}</div>}

        <form onSubmit={onSubmit}>
          <div className="campo">
            <label htmlFor="nombre">Nombre completo</label>
            <input id="nombre" name="nombre" type="text" placeholder="Juan Pérez" required autoComplete="name" value={form.nombre} onChange={onChange} />
          </div>
          <div className="campo">
            <label htmlFor="correo">Correo electrónico</label>
            <input id="correo" name="correo" type="email" placeholder="tu@correo.com" required autoComplete="email" value={form.correo} onChange={onChange} />
          </div>
          <div className="campo">
            <label htmlFor="telefono">Teléfono (opcional)</label>
            <input id="telefono" name="telefono" type="tel" placeholder="300 123 4567" autoComplete="tel" value={form.telefono} onChange={onChange} />
          </div>
          <div className="campo">
            <label htmlFor="contrasena">Contraseña</label>
            <input id="contrasena" name="contrasena" type="password" placeholder="Mínimo 8 caracteres" required minLength={8} autoComplete="new-password" value={form.contrasena} onChange={onChange} />
          </div>
          <div className="campo">
            <label htmlFor="confirmar">Confirmar contraseña</label>
            <input id="confirmar" name="confirmar" type="password" placeholder="Repite tu contraseña" required autoComplete="new-password" value={form.confirmar} onChange={onChange} />
          </div>
          <button type="submit" disabled={cargando}>{cargando ? 'Creando...' : 'Crear cuenta'}</button>
        </form>

        <p className="nota">¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link></p>
      </section>
      <footer>TODOS LOS DERECHOS RESERVADOS</footer>
    </main>
  )
}
