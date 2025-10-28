import { FormEvent, useState } from 'react'
import { api } from '../services/api'

export default function RegisterPage() {
  const defaultTenant = import.meta.env.VITE_DEFAULT_TENANT ?? 'default'
  const [tenant, setTenant] = useState(defaultTenant)
  const [username, setUser] = useState('')
  const [password, setPass] = useState('')
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true); setErr(null); setMsg(null)
    try {
      await api.post('/auth/register', {
        username, password, email, full_name: fullName, tenant_slug: tenant
      })
      setMsg('Usuario registrado. Ahora podés iniciar sesión.')
    } catch (e: any) {
      setErr(e?.response?.data?.detail ?? e.message ?? 'Error registrando')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: '56px auto', padding: 24, border: '1px solid #e2e8f0', borderRadius: 12 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>Registro</h2>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 8 }}>
        <input placeholder="Tenant" value={tenant} onChange={e=>setTenant(e.target.value)} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}/>
        <input placeholder="Usuario" value={username} onChange={e=>setUser(e.target.value)} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}/>
        <input placeholder="Contraseña" type="password" value={password} onChange={e=>setPass(e.target.value)} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}/>
        <input placeholder="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}/>
        <input placeholder="Nombre completo" value={fullName} onChange={e=>setFullName(e.target.value)} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}/>
        <button disabled={loading} style={{ padding: 10, borderRadius: 10, fontWeight: 700, background: '#2563eb', color: '#fff' }}>
          {loading ? 'Registrando…' : 'Crear cuenta'}
        </button>
      </form>
      {msg && <div style={{ color: '#16a34a', marginTop: 8 }}>{msg}</div>}
      {err && <div style={{ color: '#dc2626', marginTop: 8 }}>{err}</div>}
      <div style={{ marginTop: 12 }}>
        <a href="/login">¿Ya tenés cuenta? Iniciar sesión</a>
      </div>
    </div>
  )
}
