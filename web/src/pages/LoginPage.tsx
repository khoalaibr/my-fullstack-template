import { FormEvent, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../hooks/useTypedSelector'  
import { login } from '../features/auth/authSlice'

export default function LoginPage() {
  const dispatch = useAppDispatch()
  const { loading, error, token } = useAppSelector((s) => s.auth)

  // 👇 tenant por defecto desde env (útil para template)
  const defaultTenant = import.meta.env.VITE_DEFAULT_TENANT ?? 'default'
  const [tenant, setTenant] = useState(defaultTenant)

  const [username, setUser] = useState('')
  const [password, setPass] = useState('')

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    dispatch(login({ username, password, tenant })) // 👈 ahora manda tenant
  }

  return (
    <div style={{ maxWidth: 360, margin: '56px auto', padding: 24, border: '1px solid #e2e8f0', borderRadius: 12 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>Iniciar sesión</h2>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 8 }}>
        <input placeholder="Tenant" value={tenant} onChange={e=>setTenant(e.target.value)}
               style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}/>
        <input placeholder="Usuario" value={username} onChange={e=>setUser(e.target.value)}
               style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}/>
        <input placeholder="Contraseña" type="password" value={password} onChange={e=>setPass(e.target.value)}
               style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}/>
        <button disabled={loading} style={{ padding: 10, borderRadius: 10, fontWeight: 700, background: '#2563eb', color: '#fff' }}>
          {loading ? 'Ingresando…' : 'Entrar'}
        </button>
      </form>
      {error && <div style={{ color: '#dc2626', marginTop: 8 }}>{error}</div>}
      {token && <div style={{ color: '#16a34a', marginTop: 8 }}>¡Login OK!</div>}
      <div style={{ marginTop: 12 }}>
        <a href="/register">¿No tenés cuenta? Registrate</a>
      </div>
    </div>
    
  )
}
