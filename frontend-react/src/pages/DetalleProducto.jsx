import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Topbar from '../components/Topbar'
import { api, API_BASE } from '../api/client'
import { useCart } from '../context/CartContext'
import { formatearCOP, normalizarTexto, resolverImagen } from '../utils/format'

const FALLBACK_IMG = '/assets/modelo_camiseta_renaciente_short.png'

export default function DetalleProducto() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const [producto, setProducto] = useState(null)
  const [variantes, setVariantes] = useState([])
  const [imagenes, setImagenes] = useState([])
  const [relacionados, setRelacionados] = useState([])
  const [talla, setTalla] = useState('')
  const [color, setColor] = useState('')
  const [imagenActiva, setImagenActiva] = useState(FALLBACK_IMG)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState({ texto: '', error: false })

  useEffect(() => {
    let vivo = true
    async function cargar() {
      setLoading(true); setError(''); setMensaje({ texto: '', error: false })
      setTalla(''); setColor('')
      try {
        const [p, v, imgs] = await Promise.all([
          api.getProducto(id),
          api.getVariantes(id),
          api.getImagenes(id).catch(() => [])
        ])
        if (!vivo) return
        setProducto(p)
        document.title = `${p.nombre || 'Producto'} — RENACIENTE`
        setVariantes(Array.isArray(v) ? v : [])
        const imgsArr = Array.isArray(imgs) ? imgs : []
        setImagenes(imgsArr)
        setImagenActiva(resolverImagen(imgsArr[0]?.ruta, FALLBACK_IMG))

        // relacionados (carga imagen principal de cada uno para mostrar tarjeta real)
        const [todos, todasImgs] = await Promise.all([
          api.getProductos().catch(() => []),
          api.getTodasImagenes().catch(() => [])
        ])
        const imgMap = new Map()
        for (const im of (Array.isArray(todasImgs)?todasImgs:[])) {
          const pid = Number(im.productoId ?? im.producto_id)
          if (Number.isFinite(pid) && !imgMap.has(pid) && im.ruta) imgMap.set(pid, resolverImagen(im.ruta, FALLBACK_IMG))
        }
        const otros = (Array.isArray(todos) ? todos : []).filter(x => Number(x.id) !== Number(id))
        for (let i = otros.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [otros[i], otros[j]] = [otros[j], otros[i]] }
        setRelacionados(otros.slice(0, 3).map(p => ({...p, _imagen: imgMap.get(Number(p.id)) || FALLBACK_IMG})))
      } catch (e) {
        if (!vivo) return
        setError(e.message || 'No se pudo cargar el producto')
      } finally {
        if (vivo) setLoading(false)
      }
    }
    cargar()
    return () => { vivo = false; document.title = 'RENACIENTE' }
  }, [id])

  const tallas = useMemo(() => [...new Set(variantes.map(v => String(v.talla).trim()).filter(Boolean))], [variantes])
  const colores = useMemo(() => [...new Set(variantes.map(v => String(v.color).trim()).filter(Boolean))], [variantes])

  const varianteSeleccionada = useMemo(() => {
    if (!talla || !color) return null
    return variantes.find(v => normalizarTexto(v.talla) === normalizarTexto(talla) && normalizarTexto(v.color) === normalizarTexto(color)) || null
  }, [variantes, talla, color])

  const stock = varianteSeleccionada ? (Number(varianteSeleccionada.stock) || 0) : null
  const hayStock = stock !== null && stock > 0

  const tallasDisponibles = useMemo(() => {
    if (!color) return new Set(tallas)
    return new Set(variantes.filter(v => normalizarTexto(v.color) === normalizarTexto(color) && Number(v.stock) > 0).map(v => String(v.talla).trim()))
  }, [variantes, color, tallas])
  const coloresDisponibles = useMemo(() => {
    if (!talla) return new Set(colores)
    return new Set(variantes.filter(v => normalizarTexto(v.talla) === normalizarTexto(talla) && Number(v.stock) > 0).map(v => String(v.color).trim()))
  }, [variantes, talla, colores])

  function seleccionarTalla(t) {
    setTalla(t)
    setMensaje({ texto: '', error: false })
    // si el color actual no tiene stock con esa talla, limpiar color
    if (color) {
      const ok = variantes.some(v => normalizarTexto(v.talla) === normalizarTexto(t) && normalizarTexto(v.color) === normalizarTexto(color) && Number(v.stock) > 0)
      if (!ok) setColor('')
    }
  }
  function seleccionarColor(c) {
    setColor(c)
    setMensaje({ texto: '', error: false })
    if (talla) {
      const ok = variantes.some(v => normalizarTexto(v.color) === normalizarTexto(c) && normalizarTexto(v.talla) === normalizarTexto(talla) && Number(v.stock) > 0)
      if (!ok) setTalla('')
    }
  }

  function itemCarrito() {
    if (!producto || !varianteSeleccionada || !hayStock) return null
    return {
      id: varianteSeleccionada.id,
      productoId: producto.id,
      nombre: producto.nombre || 'Camiseta',
      precio: Number(producto.precio) || 0,
      imagen: resolverImagen(imagenActiva, FALLBACK_IMG),
      talla,
      color,
      cantidad: 1,
      stockMax: stock,
    }
  }

  function onAgregar() {
    const item = itemCarrito()
    if (!item) return
    const r = addItem(item)
    if (!r || r.ok) setMensaje({ texto: 'Producto añadido al carrito.', error: false })
    else setMensaje({ texto: r.enCarrito > 0 ? `Solo puedes agregar ${r.maxStock} unidad(es). Ya tienes ${r.enCarrito} en el carrito.` : 'No hay stock disponible para este producto.', error: true })
  }

  function onIrAPagar() {
    const item = itemCarrito()
    if (!item) return
    const r = addItem(item)
    if (!r || r.ok || r.enCarrito >= 0) navigate('/pago')
  }

  const estadoStock = !talla || !color
    ? { texto: 'Selecciona talla y color para ver disponibilidad.', clase: '' }
    : !varianteSeleccionada
      ? { texto: 'La combinación seleccionada no está disponible.', clase: 'sin-stock' }
      : hayStock
        ? { texto: `Disponible: ${stock} unidad(es).`, clase: 'con-stock' }
        : { texto: 'Agotado para la combinación seleccionada.', clase: 'sin-stock' }

  return (
    <main className="contenido_principal">
      <Topbar />

      <section className="detalle-producto" id="detalle-producto">
        <div className="galeria">
          <img id="imagen-principal" src={imagenActiva} alt={producto?.nombre || 'Camiseta Renaciente'} />
          <div className="miniaturas" id="miniaturas">
            {(imagenes.length ? imagenes : [{ ruta: FALLBACK_IMG, alt: producto?.nombre || 'Camiseta' }]).map((img, idx) => {
              const src = resolverImagen(img.ruta, FALLBACK_IMG)
              return (
              <img
                key={img.id || idx}
                src={src}
                alt={img.alt || producto?.nombre || 'Camiseta'}
                className={imagenActiva === src ? 'activa' : ''}
                onClick={() => setImagenActiva(src)}
              />)
            })}
          </div>
        </div>

        <div className="info-producto">
          {loading && <p id="estado-carga" className="stock-info">Cargando producto...</p>}
          {!loading && error && <p className="stock-info sin-stock">{error}</p>}
          {!loading && !error && producto && (
            <>
              <h1 id="nombre-producto">{producto.nombre}</h1>
              <p className="precio-detalle" id="precio-detalle">{formatearCOP(producto.precio)}</p>
              <p className="descripcion" id="descripcion-producto">{producto.descripcion || 'Sin descripción disponible.'}</p>

              <div className="campo">
                <label>Talla</label>
                <div className="opciones" id="opciones-talla">
                  {tallas.map(t => {
                    const disabled = !tallasDisponibles.has(t)
                    return (
                      <button key={t} type="button"
                        className={`${talla === t ? 'activo' : ''} ${disabled ? 'sin-disponibilidad' : ''}`}
                        disabled={disabled}
                        onClick={() => seleccionarTalla(t)}>{t}</button>
                    )
                  })}
                </div>
              </div>

              <div className="campo">
                <label>Color</label>
                <div className="opciones" id="opciones-color">
                  {colores.map(c => {
                    const disabled = !coloresDisponibles.has(c)
                    return (
                      <button key={c} type="button"
                        className={`${color === c ? 'activo' : ''} ${disabled ? 'sin-disponibilidad' : ''}`}
                        disabled={disabled}
                        onClick={() => seleccionarColor(c)}>{c}</button>
                    )
                  })}
                </div>
              </div>

              <p className={`stock-info ${estadoStock.clase}`} id="stock-info">{estadoStock.texto}</p>

              <div className="acciones-detalle">
                <button className="btn-agregar" id="btn-agregar" type="button" disabled={!hayStock} onClick={onAgregar}>Añadir al carrito</button>
                <button className="btn-comprar-ahora" id="btn-comprar-ahora" type="button" disabled={!hayStock} onClick={onIrAPagar}>Ir a pagar</button>
              </div>
              {mensaje.texto && <p className={`stock-info ${mensaje.error ? 'sin-stock' : 'con-stock'}`} style={{marginTop:10}}>{mensaje.texto}</p>}
            </>
          )}
        </div>
      </section>

      <section className="relacionados">
        <h2>También te puede gustar</h2>
        <div className="vitrina" id="relacionados-vitrina">
          {relacionados.map(p => (
            <article className="prenda" key={p.id}>
              <Link to={`/producto/${p.id}`}>
                <img src={p._imagen || FALLBACK_IMG} alt={p.nombre || 'Camiseta'} />
              </Link>
              <h3>{p.nombre}</h3>
              <p className="precio">{formatearCOP(p.precio)}</p>
            </article>
          ))}
        </div>
      </section>

      <footer>TODOS LOS DERECHOS RESERVADOS</footer>
    </main>
  )
}
