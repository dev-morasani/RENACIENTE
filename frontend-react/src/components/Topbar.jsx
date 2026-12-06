import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Topbar({ showSearch = false, search = '', onSearch = null }) {
  const { usuario, isLogged, logout } = useAuth()
  const { totalUnidades } = useCart()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    function onDoc(e) { if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false) }
    document.addEventListener('click', onDoc)
    return () => document.removeEventListener('click', onDoc)
  }, [])

  const inicial = (usuario?.nombre || 'U').trim().charAt(0).toUpperCase() || 'U'

  return (
    <header className="topbar">
      <div className="buscador">
        {showSearch && (
          <input
            id="buscar"
            type="text"
            placeholder="Buscar camisetas..."
            value={search}
            onChange={(e) => onSearch?.(e.target.value)}
          />
        )}
      </div>

      <nav className="topbar-nav">
        <ul>
          <li><NavLink to="/">Inicio</NavLink></li>
          <li><NavLink to="/sobre-nosotros">Sobre Nosotros</NavLink></li>
          <li><NavLink to="/contacto">Contacto</NavLink></li>
        </ul>
      </nav>

      <div className="acciones">
        <Link to="/carrito" className="carrito-menu" aria-label="Ver carrito">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path stroke="none" d="M0 0h24v24H0z" fill="none" />
            <path d="M4 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
            <path d="M15 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
            <path d="M17 17h-11v-14h-2" />
            <path d="M6 5l14 1l-1 7h-13" />
          </svg>
          {totalUnidades > 0 && <span className="carrito-badge">{totalUnidades}</span>}
        </Link>

        <div id="usuario-menu" className="usuario-menu" ref={menuRef}>
          {!isLogged ? (
            <div className="botones">
              <Link to="/login" className="btn">Iniciar sesión</Link>
              <Link to="/registro" className="btn btn-principal">Crear cuenta</Link>
            </div>
          ) : (
            <div className="cuenta-wrap">
              <button type="button" className="cuenta-btn" aria-label="Cuenta" onClick={() => setOpen(v => !v)}>
                <span className="cuenta-avatar">{inicial}</span>
                <span className="cuenta-nombre">{(usuario.nombre || 'Mi cuenta').split(' ')[0]}</span>
              </button>
              <div className={`cuenta-dropdown ${open ? '' : 'oculto'}`}>
                <p className="cuenta-correo">{usuario.correo || ''}</p>
                <Link to="/perfil" className="cuenta-item">Mi perfil</Link>
                <button type="button" className="cuenta-item cuenta-salir" onClick={() => { logout(); setOpen(false); navigate('/') }}>Cerrar sesión</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
