export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080/api'

export async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const message = (data && (data.message || data.mensaje)) || `Error HTTP ${res.status}`
    const error = new Error(message)
    error.status = res.status
    error.data = data
    throw error
  }
  return data
}

export const api = {
  getProductos: () => apiFetch('/productos'),
  getProducto: (id) => apiFetch(`/productos/${id}`),
  getVariantes: (productoId) => apiFetch(`/variantes?producto=${encodeURIComponent(productoId)}`),
  getTodasVariantes: () => apiFetch('/variantes'),
  getImagenes: (productoId) => apiFetch(`/imagenes?producto=${encodeURIComponent(productoId)}`),
  getTodasImagenes: () => apiFetch('/imagenes'),
  getCategorias: () => apiFetch('/categorias'),
  login: (payload) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  registro: (payload) => apiFetch('/auth/registro', { method: 'POST', body: JSON.stringify(payload) }),
  checkout: (payload) => apiFetch('/pedidos/checkout', { method: 'POST', body: JSON.stringify(payload) }),
  getPedidosPorCorreo: (correo) => apiFetch(`/pedidos?correo=${encodeURIComponent(correo)}`),
}
