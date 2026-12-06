import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AuthContext = createContext(null)
const STORAGE_KEY = 'usuario'

function leerUsuario() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => leerUsuario())

  useEffect(() => {
    if (usuario) localStorage.setItem(STORAGE_KEY, JSON.stringify(usuario))
    else localStorage.removeItem(STORAGE_KEY)
  }, [usuario])

  const value = useMemo(() => ({
    usuario,
    isLogged: !!(usuario && Number(usuario.id) > 0),
    login: (data) => setUsuario({
      id: data.id,
      nombre: data.nombre || '',
      correo: data.correo || '',
      telefono: data.telefono || ''
    }),
    logout: () => setUsuario(null),
  }), [usuario])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
