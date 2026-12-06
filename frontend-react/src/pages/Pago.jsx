import { useEffect, useMemo, useState } from 'react'
import useBodyClass from '../hooks/useBodyClass'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { api } from '../api/client'
import { formatearCOP, resolverImagen } from '../utils/format'

const COSTO_ENVIO = 8000

export default function Pago() {
  useBodyClass('pago_envio')

  const { usuario, isLogged } = useAuth()
  const { items, subtotal, clear } = useCart()
  const [form, setForm] = useState({
    nombre_cliente: '', correo: '', telefono: '', direccion: '', ciudad: '', departamento: '', metodo_pago: '', notas: ''
  })
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' })
  const [enviando, setEnviando] = useState(false)
  const [confirmacion, setConfirmacion] = useState(null)

  useEffect(() => {
    if (usuario) {
      setForm(f => ({
        ...f,
        nombre_cliente: f.nombre_cliente || usuario.nombre || '',
        correo: f.correo || usuario.correo || '',
        telefono: f.telefono || usuario.telefono || '',
      }))
    }
  }, [usuario])

  // si no hay sesión y tenía contra entrega seleccionado, limpiarlo
  useEffect(() => {
    if (!isLogged && form.metodo_pago === 'efectivo') {
      setForm(f => ({ ...f, metodo_pago: '' }))
    }
  }, [isLogged, form.metodo_pago])

  const envio = items.length > 0 ? COSTO_ENVIO : 0
  const total = subtotal + envio

  function onChange(e) {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (items.length === 0) {
      setMensaje({ texto: 'Tu carrito está vacío.', tipo: 'error' }); return
    }
    if (form.metodo_pago === 'efectivo' && !isLogged) {
      setMensaje({ texto: 'Para pagar contra entrega debes iniciar sesión con una cuenta.', tipo: 'error' }); return
    }

    const payloadItems = items.map(it => ({ varianteId: Number(it.id), cantidad: Number(it.cantidad) || 1 }))
    const invalido = payloadItems.find(i => !Number.isInteger(i.varianteId) || i.varianteId <= 0 || i.cantidad <= 0)
    if (invalido) {
      setMensaje({ texto: 'Hay un producto del carrito que no es válido. Vacía el carrito y vuelve a agregar los productos.', tipo: 'error' }); return
    }

    const payload = {
      usuarioId: isLogged ? Number(usuario.id) : null,
      nombreCliente: form.nombre_cliente.trim(),
      correo: form.correo.trim(),
      telefono: form.telefono.trim(),
      direccion: form.direccion.trim(),
      ciudad: form.ciudad.trim(),
      departamento: form.departamento.trim(),
      metodoPago: form.metodo_pago,
      notas: form.notas.trim(),
      envio: COSTO_ENVIO,
      items: payloadItems
    }

    setEnviando(true)
    setMensaje({ texto: 'Procesando tu pedido...', tipo: 'exito' })
    try {
      const data = await api.checkout(payload)
      clear()
      setConfirmacion(data)
      setMensaje({ texto: '', tipo: '' })
      setForm({ nombre_cliente: usuario?.nombre || '', correo: usuario?.correo || '', telefono: usuario?.telefono || '', direccion: '', ciudad: '', departamento: '', metodo_pago: '', notas: '' })
    } catch (err) {
      const msg = err.name === 'TypeError'
        ? 'No se pudo conectar con la API (http://localhost:8080). Enciende el backend para confirmar el pedido.'
        : err.message
      setMensaje({ texto: msg, tipo: 'error' })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="contenido_principal">
      <header className="topbar_pago_envio">
        <nav>
          <ul>
            <li><Link to="/carrito">← Volver al carrito</Link></li>
          </ul>
        </nav>
      </header>

      <div className="layout-pago">
        <section className="formulario">
          <h1>Datos de envío y pago</h1>
          <p className="subtitulo">Completa tus datos para confirmar el pedido</p>

          {mensaje.texto && <div className={`mensaje ${mensaje.tipo || ''}`} style={{display:'block'}}>{mensaje.texto}</div>}

          <form id="form-pago" onSubmit={onSubmit}>
            <div className="campo">
              <label htmlFor="nombre_cliente">Nombre completo</label>
              <input id="nombre_cliente" name="nombre_cliente" type="text" placeholder="Juan Pérez" required autoComplete="name" value={form.nombre_cliente} onChange={onChange} />
            </div>
            <div className="campo">
              <label htmlFor="correo">Correo electrónico</label>
              <input id="correo" name="correo" type="email" placeholder="tu@correo.com" required autoComplete="email" value={form.correo} onChange={onChange} />
            </div>
            <div className="campo">
              <label htmlFor="telefono">Teléfono</label>
              <input id="telefono" name="telefono" type="tel" placeholder="300 123 4567" required autoComplete="tel" value={form.telefono} onChange={onChange} />
            </div>
            <div className="campo">
              <label htmlFor="direccion">Dirección</label>
              <input id="direccion" name="direccion" type="text" placeholder="Calle 10 #5-20, Apto 301" required autoComplete="street-address" value={form.direccion} onChange={onChange} />
            </div>
            <div className="campo">
              <label htmlFor="ciudad">Ciudad</label>
              <input id="ciudad" name="ciudad" type="text" placeholder="Medellín" required autoComplete="address-level2" value={form.ciudad} onChange={onChange} />
            </div>
            <div className="campo">
              <label htmlFor="departamento">Departamento</label>
              <input id="departamento" name="departamento" type="text" placeholder="Antioquia" required autoComplete="address-level1" value={form.departamento} onChange={onChange} />
            </div>
            <div className="campo">
              <label htmlFor="metodo_pago">Método de pago</label>
              <select id="metodo_pago" name="metodo_pago" required value={form.metodo_pago} onChange={onChange}>
                <option value="">Selecciona un método</option>
                <option value="tarjeta">Tarjeta de crédito/débito</option>
                <option value="transferencia">Transferencia bancaria</option>
                {isLogged && <option value="efectivo">Efectivo contra entrega</option>}
              </select>
              {!isLogged && (
                <p className="stock-info" style={{ display: 'block', marginTop: 8 }}>
                  El pago contra entrega solo está disponible para usuarios con cuenta iniciada.
                </p>
              )}
            </div>
            <div className="campo">
              <label htmlFor="notas">Notas (opcional)</label>
              <textarea id="notas" name="notas" rows="3" placeholder="Instrucciones para la entrega..." value={form.notas} onChange={onChange}></textarea>
            </div>

            <button type="submit" id="btn-confirmar" disabled={enviando || items.length === 0}>
              {enviando ? 'Procesando...' : 'Confirmar pedido'}
            </button>
          </form>
        </section>

        <aside className="resumen-compra">
          <h2>Resumen del pedido</h2>
          <div id="resumen-items">
            {items.length === 0 ? (
              <p className="vacio">Tu carrito está vacío.</p>
            ) : items.map(item => {
              const cantidad = Number(item.cantidad) || 1
              const linea = (Number(item.precio) || 0) * cantidad
              return (
                <div className="item-resumen" key={item.id}>
                  <img src={resolverImagen(item.imagen, '/assets/modelo_camiseta_renaciente_short.png')} alt={item.nombre || 'Producto'} className="img-resumen" />
                  <div className="info-resumen">
                    <p className="nombre-resumen">{item.nombre}</p>
                    <p className="detalle-resumen">Talla {item.talla || '-'} · {item.color || '-'} · x{cantidad}</p>
                  </div>
                  <p className="precio-resumen">{formatearCOP(linea)}</p>
                </div>
              )
            })}
          </div>
          <div className="totales" id="resumen-totales">
            <div className="linea-total"><span>Subtotal</span><span>{formatearCOP(subtotal)}</span></div>
            <div className="linea-total"><span>Envío</span><span>{formatearCOP(envio)}</span></div>
            <div className="linea-total total-final"><span>Total</span><span>{formatearCOP(total)}</span></div>
          </div>
        </aside>
      </div>

      {confirmacion && (
        <div className="modal-pedido-overlay" onClick={(e) => { if (e.target === e.currentTarget) setConfirmacion(null) }}>
          <div className="modal-pedido" role="dialog" aria-modal="true" aria-label="Pedido confirmado">
            <div className="modal-pedido-icono" aria-hidden="true">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon icon-tabler icons-tabler-outline icon-tabler-checkbox">
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path d="M9 11l3 3l8 -8" />
                <path d="M20 12v6a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h9" />
              </svg>
            </div>
            <p className="modal-pedido-etiqueta">RENACIENTE</p>
            <h2>¡Pedido confirmado!</h2>
            <p className="modal-pedido-texto">Tu compra fue registrada con éxito.</p>
            <div className="modal-pedido-datos">
              <p><span>Código</span><strong>{confirmacion.codigo || '-'}</strong></p>
              <p><span>Total</span><strong>{formatearCOP(confirmacion.total)}</strong></p>
            </div>
            <p className="modal-pedido-nota">Guarda tu código para consultar tu pedido.</p>
            <div className="modal-pedido-acciones">
              <Link className="btn-primario" to="/">Seguir comprando</Link>
              <button type="button" className="btn-secundario" onClick={() => setConfirmacion(null)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      <footer>TODOS LOS DERECHOS RESERVADOS</footer>
    </main>
  )
}
