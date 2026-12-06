import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

function claveCarrito(usuario) {
  if (usuario && usuario.id) return `carrito_${usuario.id}`
  return 'carrito_invitado'
}

function leerCarrito(clave) {
  try {
    const raw = localStorage.getItem(clave)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const { usuario } = useAuth()
  const clave = claveCarrito(usuario)
  const [items, setItems] = useState(() => leerCarrito(clave))

  // cuando cambia usuario, cargar su carrito (y evitar sobrescribir con items del usuario anterior)
  useEffect(() => {
    setItems(leerCarrito(clave))
  }, [clave])

  useEffect(() => {
    localStorage.setItem(clave, JSON.stringify(items))
  }, [clave, items])

  const apiCart = useMemo(() => ({
    items,
    totalUnidades: items.reduce((acc, it) => acc + (Number(it.cantidad) || 0), 0),
    subtotal: items.reduce((acc, it) => acc + (Number(it.precio) || 0) * (Number(it.cantidad) || 0), 0),

    addItem(item) {
      const existe = items.find(p => p.id === item.id)
      const maxStock = Number(item.stockMax ?? (existe ? existe.stockMax : Infinity))
      const actual = existe ? (Number(existe.cantidad) || 0) : 0
      const nueva = Number(item.cantidad) || 1
      if (Number.isFinite(maxStock) && actual + nueva > maxStock) {
        return { ok: false, maxStock, enCarrito: actual }
      }
      setItems(prev => {
        const ex = prev.find(p => p.id === item.id)
        const act = ex ? (Number(ex.cantidad) || 0) : 0
        const max = Number(item.stockMax ?? (ex ? ex.stockMax : Infinity))
        const cant = Number(item.cantidad) || 1
        if (Number.isFinite(max) && act + cant > max) return prev
        if (ex) return prev.map(p => p.id === item.id ? { ...p, cantidad: act + cant, stockMax: item.stockMax ?? p.stockMax } : p)
        return [...prev, { ...item, cantidad: cant }]
      })
      return { ok: true }
    },

    updateCantidad(id, delta) {
      const it = items.find(x => x.id === id)
      if (!it) return { limited: false }
      let nueva = (Number(it.cantidad) || 1) + delta
      const maxStock = Number(it.stockMax)
      let limited = false
      if (Number.isFinite(maxStock) && maxStock > 0 && nueva > maxStock) { nueva = maxStock; limited = true }
      if (nueva < 1) nueva = 1
      setItems(prev => prev.map(p => p.id === id ? { ...p, cantidad: nueva } : p))
      return { limited }
    },

    removeItem(id) { setItems(prev => prev.filter(it => it.id !== id)) },
    clear() { setItems([]) },
    claveActual: clave,
  }), [items, clave])

  return <CartContext.Provider value={apiCart}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider')
  return ctx
}
