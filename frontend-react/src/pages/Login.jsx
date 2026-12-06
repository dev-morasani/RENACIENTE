import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../api/client'
import useBodyClass from '../hooks/useBodyClass'

export default function Login() {
  useBodyClass('auth')

  const { login, usuario } = useAuth()
  const navigate = useNavigate()
  const [correo, setCorreo] = useState(usuario?.correo || '')
  const [contrasena, setContrasena] = useState('')
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' })
  const [cargando, setCargando] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    if (!correo.trim() || !contrasena) { setMensaje({ texto: 'Ingresa tu correo y contraseña.', tipo: 'error' }); return }
    setCargando(true)
    setMensaje({ texto: 'Iniciando sesión...', tipo: 'exito' })
    try {
      const usuario = await api.login({ correo: correo.trim(), contrasena })
      login(usuario)
      setMensaje({ texto: 'Sesión iniciada. Redirigiendo...', tipo: 'exito' })
      setTimeout(() => navigate('/'), 600)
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
        <h1>Iniciar sesión</h1>
        <p className="subtitulo">Bienvenido de nuevo a Renaciente</p>

        {mensaje.texto && <div className={`mensaje ${mensaje.tipo}`} style={{display:'block'}}>{mensaje.texto}</div>}

        <form onSubmit={onSubmit}>
          <div className="campo">
            <label htmlFor="correo">Correo electrónico</label>
            <input id="correo" type="email" placeholder="tu@correo.com" required autoComplete="email" value={correo} onChange={e => setCorreo(e.target.value)} />
          </div>
          <div className="campo">
            <label htmlFor="contrasena">Contraseña</label>
            <input id="contrasena" type="password" placeholder="Tu contraseña" required autoComplete="current-password" value={contrasena} onChange={e => setContrasena(e.target.value)} />
          </div>
          <button type="submit" disabled={cargando}>{cargando ? 'Ingresando...' : 'Entrar'}</button>
        </form>

        <p className="nota">¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link></p>
        <p className="nota"><a href="#">¿Olvidaste tu contraseña?</a></p>
      </section>
      <footer>TODOS LOS DERECHOS RESERVADOS</footer>
    </main>
  )
}
