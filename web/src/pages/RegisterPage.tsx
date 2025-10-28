import { FormEvent, useState } from 'react'
import { api } from '@/services/api'
import PageLayout from '@/components/layout/PageLayout'

export default function RegisterPage() {
  const [tenant, setTenant] = useState(import.meta.env.VITE_DEFAULT_TENANT ?? 'default')
  const [username, setUser] = useState('')
  const [password, setPass] = useState('')
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')

  const [loading, setLoading] = useState(false)
  const [ok, setOk] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true); setErr(null); setOk(null)
    try {
      await api.post('/auth/register', {
        username,
        password,
        email,
        full_name: fullName,
        tenant_slug: tenant,
      })
      setOk('Usuario registrado. Ahora podés ir a /login e iniciar sesión.')
      setUser(''); setPass(''); setEmail(''); setFullName('')
    } catch (e: any) {
      const detail = e?.response?.data?.detail || e?.message || 'Error registrando'
      setErr(detail)
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageLayout>
      <div style={{ maxWidth: 420, margin: '24px auto', padding: 24, border: '1px solid #e2e8f0', borderRadius: 12, background: '#fff' }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>Registro</h2>
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 8 }}>
          <input placeholder="Tenant" value={tenant} onChange={e=>setTenant(e.target.value)}
                 style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}/>
          <input placeholder="Usuario" value={username} onChange={e=>setUser(e.target.value)}
                 style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}/>
          <input placeholder="Correo" value={email} onChange={e=>setEmail(e.target.value)}
                 style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}/>
          <input placeholder="Nombre completo" value={fullName} onChange={e=>setFullName(e.target.value)}
                 style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}/>
          <input placeholder="Contraseña" type="password" value={password} onChange={e=>setPass(e.target.value)}
                 style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}/>
          <button disabled={loading}
                  style={{ padding: 10, borderRadius: 10, fontWeight: 700, background: '#2563eb', color: '#fff' }}>
            {loading ? 'Registrando…' : 'Crear cuenta'}
          </button>
        </form>
        {ok && <div style={{ color: '#16a34a', marginTop: 8 }}>{ok}</div>}
        {err && <div style={{ color: '#dc2626', marginTop: 8 }}>{err}</div>}
      </div>
    </PageLayout>
  )
}
