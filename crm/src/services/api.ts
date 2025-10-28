import axios from 'axios'

// 🔒 Limpia el token si está vencido (se ejecuta al cargar la app)
(function clearExpiredToken() {
  const raw = localStorage.getItem('token')
  if (!raw) return
  try {
    // Decodifica payload del JWT (base64url -> base64)
    const [, payloadB64] = raw.split('.')
    const payloadJson = atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/'))
    const payload = JSON.parse(payloadJson)
    const exp = typeof payload?.exp === 'number' ? payload.exp : undefined

    const now = Math.floor(Date.now() / 1000)
    if (exp && exp <= now) {
      localStorage.removeItem('token')
      console.info('[CRM] Token expirado: limpiado de localStorage')
    }
  } catch {
    // Si falla el parseo, no rompemos el flujo
  }
})()

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 15000,
})

// 👇 DEBUG: ver en consola del navegador qué baseURL está usando
console.log('[CRM] baseURL =', import.meta.env.VITE_API_URL || 'http://localhost:8000')

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') // simple y práctico para ahora
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Opcional: si el gateway devuelve 401, limpiar y redirigir a /login
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)
