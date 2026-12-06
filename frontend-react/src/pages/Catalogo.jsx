import { useEffect, useMemo, useState } from 'react'
import useBodyClass from '../hooks/useBodyClass'
import { Link } from 'react-router-dom'
import Topbar from '../components/Topbar'
import { api } from '../api/client'
import { formatearCOP, normalizarTexto, resolverImagen } from '../utils/format'

const CATEGORIAS = [
  { titulo: 'Cuellos', items: [
    ['cuello-redondo','Cuello redondo'], ['cuello-en-v','Cuello en V'], ['cuello-alto','Cuello alto'],
    ['cuello-barco','Cuello barco'], ['cuello-henley','Cuello Henley'], ['cuello-polo','Cuello polo'],
  ]},
  { titulo: 'Mangas', items: [
    ['manga-corta','Manga corta'], ['manga-larga','Manga larga'], ['manga-tres-cuartos','Manga tres cuartos'],
    ['sin-mangas','Sin mangas'], ['manga-raglan','Manga raglán'], ['manga-caida','Manga caída'],
    ['manga-jamon','Manga jamón'], ['manga-farol','Manga farol'], ['manga-murcielago','Manga murciélago'],
  ]},
  { titulo: 'Cortes', items: [
    ['slim-fit','Slim fit'], ['regular-fit','Regular fit'], ['relaxed-fit','Relaxed fit'],
    ['oversize','Oversize'], ['cropped','Cropped'], ['boxy','Boxy'],
  ]},
]
const TALLAS = ['XS','S','M','L','XL','XXL']
const FALLBACK_IMG = '/assets/modelo_camiseta_renaciente_short.png'

function inferirCategoria(nombre) {
  const n = normalizarTexto(nombre).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  // mismo orden que js/index.js: lo específico primero
  if (n.includes('cuello redondo')) return 'cuello-redondo'
  if (n.includes('cuello en v')) return 'cuello-en-v'
  if (n.includes('cuello alto')) return 'cuello-alto'
  if (n.includes('cuello barco')) return 'cuello-barco'
  if (n.includes('cuello henley')) return 'cuello-henley'
  if (n.includes('cuello polo')) return 'cuello-polo'

  if (n.includes('sin mangas')) return 'sin-mangas'
  if (n.includes('manga corta')) return 'manga-corta'
  if (n.includes('manga larga')) return 'manga-larga'
  if (n.includes('manga tres cuartos')) return 'manga-tres-cuartos'
  if (n.includes('manga raglan')) return 'manga-raglan'
  if (n.includes('manga caida')) return 'manga-caida'
  if (n.includes('manga jamon')) return 'manga-jamon'
  if (n.includes('manga farol')) return 'manga-farol'
  if (n.includes('manga murcielago')) return 'manga-murcielago'

  if (n.includes('slim fit')) return 'slim-fit'
  if (n.includes('regular fit')) return 'regular-fit'
  if (n.includes('relaxed fit')) return 'relaxed-fit'
  if (n.includes('oversize')) return 'oversize'
  if (n.includes('cropped')) return 'cropped'
  if (n.includes('boxy')) return 'boxy'
  return 'otros'
}

export default function Catalogo() {
  useBodyClass('index')

  const [productos, setProductos] = useState([])
  const [variantes, setVariantes] = useState([])
  const [imagenes, setImagenes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [categoriaActiva, setCategoriaActiva] = useState('')
  const [tallasActivas, setTallasActivas] = useState([])
  const [orden, setOrden] = useState('desc')

  useEffect(() => {
    let vivo = true
    async function cargar() {
      setLoading(true); setError('')
      try {
        const [p, v, i] = await Promise.all([
          api.getProductos(),
          api.getTodasVariantes().catch(() => []),
          api.getTodasImagenes().catch(() => [])
        ])
        if (!vivo) return
        setProductos(Array.isArray(p) ? p : [])
        setVariantes(Array.isArray(v) ? v : [])
        setImagenes(Array.isArray(i) ? i : [])
      } catch (e) {
        if (!vivo) return
        setError(e.name === 'TypeError'
          ? 'No se pudo conectar con la API (http://localhost:8080). Enciende el backend para ver los productos de la base de datos.'
          : (e.message || 'Error cargando productos'))
      } finally {
        if (vivo) setLoading(false)
      }
    }
    cargar()
    return () => { vivo = false }
  }, [])

  const imagenPorProducto = useMemo(() => {
    const m = new Map()
    for (const img of imagenes) {
      const id = Number(img.productoId ?? img.producto_id)
      if (Number.isFinite(id) && !m.has(id) && img.ruta) m.set(id, resolverImagen(img.ruta, FALLBACK_IMG))
    }
    return m
  }, [imagenes])

  const tallasConStockPorProducto = useMemo(() => {
    const m = new Map()
    for (const v of variantes) {
      const id = Number(v.productoId ?? v.producto_id)
      const stock = Number(v.stock)
      if (!Number.isFinite(id) || stock <= 0) continue
      if (!m.has(id)) m.set(id, new Set())
      m.get(id).add(String(v.talla).trim())
    }
    return m
  }, [variantes])

  const productosView = useMemo(() => {
    const texto = normalizarTexto(busqueda)
    const lista = productos
      .map(p => {
        const tallasSet = tallasConStockPorProducto.get(Number(p.id)) || new Set()
        return {
          ...p,
          _tallas: Array.from(tallasSet),
          _categoria: inferirCategoria(p.nombre),
          _imagen: imagenPorProducto.get(Number(p.id)) || FALLBACK_IMG,
          _precio: Number(p.precio)
        }
      })
      .filter(p => {
        if (categoriaActiva && p._categoria !== categoriaActiva) return false
        if (tallasActivas.length > 0 && !p._tallas.some(t => tallasActivas.includes(t))) return false
        if (texto && !normalizarTexto(p.nombre).includes(texto)) return false
        return true
      })
      .sort((a,b) => orden === 'asc' ? a._precio - b._precio : b._precio - a._precio)
    return lista
  }, [productos, imagenPorProducto, tallasConStockPorProducto, busqueda, categoriaActiva, tallasActivas, orden])

  function toggleTalla(t) {
    setTallasActivas(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])
  }
  function limpiar() {
    setBusqueda(''); setCategoriaActiva(''); setTallasActivas([]); setOrden('desc')
  }

  return (
    <div className="index">
      <aside className="sidebar">
        <div className="nombre_tienda">RENACIENTE </div>
        {CATEGORIAS.map(grupo => (
          <div className="grupo-categorias" key={grupo.titulo}>
            <h2>{grupo.titulo}</h2>
            <ul>
              {grupo.items.map(([slug, label]) => (
                <li key={slug}>
                  <a
                    href="#"
                    className={categoriaActiva === slug ? 'activa' : ''}
                    onClick={(e) => { e.preventDefault(); setCategoriaActiva(prev => prev === slug ? '' : slug) }}
                  >{label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </aside>

      <main className="contenido_principal">
        <Topbar showSearch search={busqueda} onSearch={setBusqueda} />

        <h1 className="titulo-vitrina">Camisetas RENACIENTE</h1>

        <section className="filtro-tallas" aria-label="Filtrar por talla">
          <div className="opciones-tallas">
            {TALLAS.map(t => (
              <label key={t}>
                <input type="checkbox" value={t} checked={tallasActivas.includes(t)} onChange={() => toggleTalla(t)} />  {t}
              </label>
            ))}
          </div>

          <div className="ordenar-precio">
            <label htmlFor="orden-precio">Ordenar por precio:</label>
            <select id="orden-precio" value={orden} onChange={(e) => setOrden(e.target.value)}>
              <option value="desc">Mayor a menor</option>
              <option value="asc">Menor a mayor</option>
            </select>
          </div>

          <button id="btn-limpiar" className="btn-limpiar" type="button" onClick={limpiar}>Limpiar filtros</button>
        </section>

        <section className="vitrina" id="vitrina">
          {loading && <p className="stock-info">Cargando productos...</p>}
          {!loading && error && <p className="stock-info sin-stock">{error}</p>}
          {!loading && !error && productos.length === 0 && (
            <p className="stock-info">No hay productos en la base de datos.</p>
          )}
          {!loading && !error && productos.length > 0 && productosView.length === 0 && (
            <p className="stock-info sin-stock">No hay prendas que coincidan con los filtros.</p>
          )}
          {!loading && !error && productosView.map(p => (
            <article className="prenda" key={p.id} data-tallas={p._tallas.join(' ')} data-categoria={p._categoria}>
              <Link to={`/producto/${p.id}`}>
                <img src={p._imagen} alt={p.nombre || 'Camiseta'} />
              </Link>
              <h3>{p.nombre}</h3>
              <p className="precio" data-precio={p._precio}>{formatearCOP(p._precio)}</p>
            </article>
          ))}
        </section>
      </main>
      <footer>TODOS LOS DERECHOS RESERVADOS</footer>
    </div>
  )
}
