import { useEffect, useState } from 'react'
import useBodyClass from '../hooks/useBodyClass'
import { Link } from 'react-router-dom'
import Topbar from '../components/Topbar'
import { useAuth } from '../context/AuthContext'
import { api } from '../api/client'
import { formatearCOP } from '../utils/format'

function formatearFecha(valor) {
  if (!valor) return '-'
  const d = new Date(String(valor).replace(' ', 'T'))
  if (isNaN(d.getTime())) return String(valor)
  return d.toLocaleString('es-CO')
}

export default function Perfil() {
  useBodyClass('perfil-page')

  const { usuario, isLogged, logout } = useAuth()
  const [pedidos, setPedidos] = useState([])
  const [estado, setEstado] = useState('Cargando compras...')
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!isLogged) return
    let vivo = true
    async function cargar() {
      setEstado('Cargando compras...'); setError(false)
      try {
        const data = await api.getPedidosPorCorreo(usuario.correo)
        if (!vivo) return
        const lista = Array.isArray(data) ? data : []
        setPedidos(lista)
        setEstado(lista.length === 0 ? 'Aún no tienes compras registradas.' : `Tienes ${lista.length} compra(s).`)
      } catch (e) {
        if (!vivo) return
        setError(true)
        setEstado(e.name === 'TypeError'
          ? 'No se pudo conectar con la API (http://localhost:8080). Enciende el backend para ver tu historial.'
          : e.message)
      }
    }
    cargar()
    return () => { vivo = false }
  }, [isLogged, usuario?.correo])

  return (
    <main className="contenido_principal">
      <Topbar />

      <section className="perfil-layout">
        <div className="perfil-card">
          <p className="resumen-etiqueta">Mi cuenta</p>
          <h1>Perfil</h1>
          {!isLogged ? (
            <div id="perfil-sin-sesion">
              <p className="subtitulo">No has iniciado sesión.</p>
              <div className="botones">
                <Link to="/login" className="btn">Iniciar sesión</Link>
                <Link to="/registro" className="btn btn-principal">Crear cuenta</Link>
              </div>
            </div>
          ) : (
            <div id="perfil-datos">
              <p className="subtitulo">Tus datos de cuenta</p>
              <div className="perfil-dato"><span>Nombre</span><strong>{usuario.nombre || '-'}</strong></div>
              <div className="perfil-dato"><span>Correo</span><strong>{usuario.correo || '-'}</strong></div>
              <div className="perfil-dato"><span>Teléfono</span><strong>{usuario.telefono || '-'}</strong></div>
              <div className="perfil-acciones">
                <Link className="btn-primario" to="/">Ir a la tienda</Link>
                <button id="perfil-cerrar-sesion" className="btn-secundario" type="button" onClick={logout}>Cerrar sesión</button>
              </div>
            </div>
          )}
        </div>

        <div className="perfil-card">
          <p className="resumen-etiqueta">Compras</p>
          <h2>Historial de compras</h2>
          <p className={`subtitulo ${error ? 'sin-stock' : ''}`}>{isLogged ? estado : 'Inicia sesión para ver tu historial de compras.'}</p>
          <div id="historial-compras" className="historial-compras">
            {isLogged && pedidos.map(p => {
              const items = Array.isArray(p.items) ? p.items : []
              return (
                <article className="pedido-card" key={p.id}>
                  <div className="pedido-header">
                    <div>
                      <p className="pedido-codigo">Pedido {p.codigo || ('#' + p.id)}</p>
                      <p className="pedido-fecha">{formatearFecha(p.fecha)} · Estado: {p.estado || '-'}</p>
                    </div>
                    <p className="pedido-total">{formatearCOP(p.total)}</p>
                  </div>
                  <div className="pedido-detalle">
                    <p><strong>Envío a:</strong> {p.nombreCliente || '-'} — {p.direccion || '-'}, {p.ciudad || '-'}</p>
                    <p><strong>Teléfono:</strong> {p.telefono || '-'} · <strong>Correo:</strong> {p.correo || '-'}</p>
                    <p><strong>Método de pago:</strong> {p.metodoPago || '-'}</p>
                    {p.notas ? <p><strong>Notas:</strong> {p.notas}</p> : null}
                  </div>
                  <div className="pedido-items">
                    <table className="pedido-tabla">
                      <thead><tr><th>Producto</th><th>Talla</th><th>Color</th><th>Cant.</th><th>Precio</th></tr></thead>
                      <tbody>
                        {items.length === 0 ? (
                          <tr><td colSpan="5">Sin items</td></tr>
                        ) : items.map(it => (
                          <tr key={it.id || `${it.varianteId}-${it.productoNombre}`}>
                            <td>{it.productoNombre || 'Producto'}</td>
                            <td>{it.talla || '-'}</td>
                            <td>{it.color || '-'}</td>
                            <td>{Number(it.cantidad) || 0}</td>
                            <td>{formatearCOP(it.precioUnitario)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="pedido-totales">
                    <span>Subtotal: {formatearCOP(p.subtotal)}</span>
                    <span>Envío: {formatearCOP(p.envio)}</span>
                    <span className="total-final">Total: {formatearCOP(p.total)}</span>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <footer>TODOS LOS DERECHOS RESERVADOS</footer>
    </main>
  )
}
