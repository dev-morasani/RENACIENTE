export function formatearCOP(valor) {
  const numero = Number(valor)
  if (!Number.isFinite(numero)) return '$0'
  return numero.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
}

export function normalizarTexto(v) {
  return String(v ?? '').trim().toLowerCase()
}

export function resolverImagen(ruta, fallback = '/assets/modelo_camiseta_renaciente_short.png') {
  if (!ruta) return fallback
  const r = String(ruta).trim()
  if (!r) return fallback
  if (/^https?:\/\//i.test(r) || r.startsWith('data:')) return r
  // rutas antiguas del proyecto (../src/assets/..., src/assets/..., assets/...)
  const m = r.match(/(?:^|\/)assets\/([^\/?#]+)$/i)
  if (m) return `/assets/${m[1]}`
  // si viene como imagenes/... o ../imagenes/... dejarla relativa a public si existe
  const limpia = r.replace(/^\.\.\//, '').replace(/^\.\//, '')
  if (limpia.startsWith('/')) return limpia
  return `/${limpia}`
}
