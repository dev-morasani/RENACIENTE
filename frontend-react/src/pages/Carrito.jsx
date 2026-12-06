import { useState } from 'react'
import { Link } from 'react-router-dom'
import useBodyClass from '../hooks/useBodyClass'
import Topbar from '../components/Topbar'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { formatearCOP, resolverImagen } from '../utils/format'

const COSTO_ENVIO = 8000

export default function Carrito() {
  useBodyClass('carrito-page')

  const { usuario } = useAuth()
  const { items, subtotal, updateCantidad, removeItem } = useCart()
  const [aviso, setAviso] = useState('')

  const envio = items.length > 0 ? COSTO_ENVIO : 0
  const total = subtotal + envio

  function cambiarCantidad(id, delta) {
    const resultado = updateCantidad(id, delta)
    if (resultado?.limited) {
      setAviso('Alcanzaste el máximo disponible en stock para este producto.')
    } else {
      setAviso('')
    }
  }

  function eliminar(id) {
    setAviso('')
    removeItem(id)
  }

  return (
    <main className="contenido_principal">
      <Topbar />
      <section className="carrito">
        <h1 id="titulo-carrito">
          {usuario?.nombre ? `Carrito de ${usuario.nombre}` : 'Tu carrito'}
        </h1>

        {aviso && <p className="stock-info sin-stock">{aviso}</p>}

        {items.length === 0 ? (
          <div className="lista-carrito" id="lista-carrito">
            <div className="carrito-vacio">
              <p>Tu carrito está vacío.</p>
              <Link to="/">Ver camisetas</Link>
            </div>
          </div>
        ) : (
          <>
            <div className="lista-carrito" id="lista-carrito">
              {items.map(item => {
                const cantidad = Number(item.cantidad) || 1
                const maxStock = Number(item.stockMax)
                const tieneStockMax = Number.isFinite(maxStock) && maxStock > 0
                const enMaximo = tieneStockMax && cantidad >= maxStock
                return (
                  <div className="item-carrito" key={item.id}>
                    <img src={resolverImagen(item.imagen, '/assets/modelo_camiseta_renaciente_short.png')} alt={item.nombre || 'Producto'} className="img-carrito" />
                    <div className="info-carrito">
                      <p className="nombre">{item.nombre || 'Producto'}</p>
                      <p className="detalle">Talla: {item.talla || '-'} · Color: {item.color || '-'}</p>
                      <p className="detalle">Precio unitario: {formatearCOP(item.precio)}</p>
                      {tieneStockMax && (
                        <p className="detalle">
                          {enMaximo ? `Máximo disponible: ${maxStock}` : `Disponibles: ${maxStock}`}
                        </p>
                      )}
                    </div>
                    <div className="controles">
                      <button className="btn-cantidad" onClick={() => cambiarCantidad(item.id, -1)} disabled={cantidad <= 1}>−</button>
                      <span className="cantidad">{cantidad}</span>
                      <button className="btn-cantidad" onClick={() => cambiarCantidad(item.id, 1)} disabled={enMaximo} title={enMaximo ? 'Stock máximo alcanzado' : ''}>+</button>
                      <button className="btn-eliminar" onClick={() => eliminar(item.id)}>Eliminar</button>
                    </div>
                    <p className="precio-item">{formatearCOP((Number(item.precio) || 0) * cantidad)}</p>
                  </div>
                )
              })}
            </div>

            <div className="carrito-resumen" id="resumen-carrito">
              <div className="resumen-fila"><span>Subtotal</span><span>{formatearCOP(subtotal)}</span></div>
              <div className="resumen-fila"><span>Envío</span><span>{formatearCOP(envio)}</span></div>
              <div className="resumen-fila total"><span>Total</span><span>{formatearCOP(total)}</span></div>
              <div className="acciones-carrito">
                <Link to="/" className="btn-secundario">Seguir comprando</Link>
                <Link to="/pago" className="btn-primario">Ir a pagar</Link>
              </div>
            </div>
          </>
        )}
      </section>
      <footer>TODOS LOS DERECHOS RESERVADOS</footer>
    </main>
  )
}
