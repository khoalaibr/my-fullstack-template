Vamos a hacer así. 
Te voy a pasar como está constituida, tanto mi carpeta crm como web. No quiero que haya confusion. Y asi conocer mejor mi template.
Te paso yo todos los archivos para que los conozcasa y puedas con eso mejorarlo un poco, en la medida de lo posible:

web/
├─ Dockerfile.dev
├─ package.json
├─ tsconfig.json
├─ vite.config.ts
├─ postcss.config.js
├─ tailwind.config.ts
├─ index.html
├─ src/
│ ├─ app/
│ │ └─ store.ts
│ ├─ assets/
│ ├─ components/
│ │ ├─ ui/
│ │ │ ├─ Button.tsx
│ │ ├─ layout/
│ │ │ ├─ Sidebar.tsx
│ │ ├─ ProtectedRoute.tsx
│ ├─ features/
│ │ └─ auth/
│ │ └─ authSlice.ts
│ │ └─ status/
│ │ └─ statusSlice.ts
│ ├─ hooks/
│ │ └─ useTypedSelector.ts
│ ├─ pages/
│ │ ├─ ChatPage.tsx
│ │ └─ StyleGuidePage.tsx
│ ├─ services/
│ │ └─ api.ts
│ ├─ styles/
│ │ └─ index.css
│ ├─ App.tsx
│ └─ main.tsx
│ └─ vite-env.d.tsx

Así es mi estructura hoy en día, excepto una cosa
│ ├─ hooks/
│ │ └─ useTypedSelector.ts
Esto en realidad fue planificado, pero no existe. Y creo que debería existir, no te parece? No entiendo porque dejé de afuera los hooks en mi programación. 
Podemos mejorar mi template, agregandolo? Vi que me pasaste el codigo en tu canvas, pero si lo aplico no resultará de nada, porque no está relacionado con el resto del codigo.
Y si ves otras mejoras, en base a lo que te voy a pasar: adelante!!
Por ejemplo, al ver tu propuesta, veo que también me falta una pagina de estilos. Estaria bueno, ya que es un template. Si consideras la coocamos. 
Solo quiero que tengamos mucho cuidado para no romper nada. Ya que en este punto está funcionando todo bien. 
Me parece que estraría bien comenzar con la documentación de lo que es front (crm y web), luego continuamos con backend y el resto.
Van los archivos para qu entiendas mejora mi front:

# web/Dockerfile.dev

FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./
RUN if [ -f yarn.lock ]; then yarn install; \
    elif [ -f pnpm-lock.yaml ]; then npm i -g pnpm && pnpm i; \
    else npm i; fi
COPY . .
EXPOSE 5173

# package.json

{
    "name": "crm",
    "version": "0.1.0",
    "private": true,
    "type": "module",
    "scripts": {
        "dev": "vite",
        "build": "tsc -b && vite build",
        "preview": "vite preview --host"
    },
    "dependencies": {
        "@reduxjs/toolkit": "^2.2.7",
        "axios": "^1.7.7",
        "react": "^18.3.1",
        "react-dom": "^18.3.1",
        "react-redux": "^9.1.2",
        "react-router-dom": "^6.26.2",
        "tailwind-merge": "^2.5.2"
    },
    "devDependencies": {
        "@vitejs/plugin-react": "^4.3.1",
        "@types/react": "^18.3.7",
        "@types/react-dom": "^18.3.2",
        "autoprefixer": "^10.4.20",
        "postcss": "^8.4.47",
        "tailwindcss": "^3.4.14",
        "typescript": "^5.6.3",
        "vite": "^5.4.8"
    }
}

# web/tailwind.config.ts

import type { Config } from 'tailwindcss'
export default {
    content: ['./index.html','./src/**/*.{ts,tsx}'],
    theme: { extend: {} },
    plugins: []
} satisfies Config

# web/postcss.config.js

export default {
plugins: {
tailwindcss: {},
autoprefixer: {},
},
};

# web/src/styles/index.css

@tailwind base;
@tailwind components;
@tailwind utilities;

# web/tsconfig.json

{
    "compilerOptions": {
        "target": "ES2020",
        "lib": ["ES2020", "DOM", "DOM.Iterable"],
        "module": "ESNext",
        "skipLibCheck": true,
        "allowSyntheticDefaultImports": true,
        "esModuleInterop": true,
        "moduleResolution": "bundler",
        "resolveJsonModule": true,
        "isolatedModules": true,
        "jsx": "react-jsx",
        "baseUrl": ".",
        "paths": {
        "@/components/*": ["src/components/*"],
        "@/features/*": ["src/features/*"],
        "@/pages/*": ["src/pages/*"],
        "@/services/*": ["src/services/*"],
        "@/app/*": ["src/app/*"]
        }
    },
    "include": ["src"]
}

# web/vite.config.ts

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
export default defineConfig({
    plugins: [react()],
    server: { host: true, port: 5173 },
    resolve: { alias: { '@': path.resolve(__dirname, './src') } }
})

# web/index.html

<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>WEB</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>

# web/src/app/store.ts

import { configureStore } from '@reduxjs/toolkit'
import statusReducer from '../features/status/statusSlice'
import authReducer from '../features/auth/authSlice'

export const store = configureStore({
  reducer: { status: statusReducer, auth: authReducer },
})
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

# web/src/features/auth/authSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { api } from '../../services/api'

type AuthState = { token?: string; loading: boolean; error?: string }
const initialState: AuthState = { token: localStorage.getItem('token') || undefined, loading: false }

// 👇 ahora recibimos tenant
export const login = createAsyncThunk(
  'auth/login',
  async (cred: { username: string; password: string; tenant: string }, { rejectWithValue }) => {
    try {
      const body = new URLSearchParams()
      body.set('username', cred.username)
      body.set('password', cred.password)

      // 👇 importante: pasar tenant en query
      const { data } = await api.post(`/auth/token?tenant=${encodeURIComponent(cred.tenant)}`, body.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })
      return data?.access_token as string
    } catch (err: any) {
      const detail = err?.response?.data?.detail
      return rejectWithValue(detail || err.message || 'Login failed')
    }
  }
)

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (s) => { s.token = undefined; localStorage.removeItem('token') }
  },
  extraReducers: (b) => {
    b.addCase(login.pending,  (s) => { s.loading = true; s.error = undefined })
     .addCase(login.fulfilled,(s,a)=>{ s.loading = false; s.token = a.payload; localStorage.setItem('token', a.payload) })
     // 👇 usa el mensaje del rejectWithValue si lo hay
     .addCase(login.rejected, (s,a)=>{ s.loading = false; s.error = (a.payload as string) ?? a.error.message })
  }
})

export const { logout } = slice.actions
export default slice.reducer

# web/src/features/status/statusSlice.ts

import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api } from '../../services/api'


type State = { api?: boolean; db?: boolean; cache?: boolean; loading: boolean; error?: string }
const initialState: State = { loading: false }


export const checkStatus = createAsyncThunk('status/check', async () => {
    const base = '/api/v1'
    const [apiRes, dbRes, cacheRes] = await Promise.all([
        api.get(`${base}/health`),
        api.get(`${base}/db/health`),
        api.get(`${base}/cache/health`),
    ])
    return {
        api: apiRes.data?.status === 'ok',
        db: dbRes.data?.db === 'ok',
        cache: cacheRes.data?.redis === 'ok',
    }
})


const slice = createSlice({
    name: 'status',
    initialState,
    reducers: {},
    extraReducers: (b) => {
        b.addCase(checkStatus.pending, (s) => { s.loading = true; s.error = undefined })
        .addCase(checkStatus.fulfilled, (s, a) => { s.loading = false; s.api = a.payload.api; s.db = a.payload.db; s.cache = a.payload.cache })
        .addCase(checkStatus.rejected, (s, a) => { s.loading = false; s.error = a.error.message })
    },
})


export default slice.reducer

# web/src/services/api.ts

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

# web/src/components/ui/Button.tsx

import { ButtonHTMLAttributes } from 'react'


interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost'
}


export default function Button({ variant = 'primary', style, ...props }: Props) {
    const base: React.CSSProperties = {
        padding: '8px 16px', borderRadius: 12, fontWeight: 600, cursor: 'pointer',
        border: '1px solid #e2e8f0', background: variant === 'primary' ? '#2563eb' : '#fff', color: variant === 'primary' ? '#fff' : '#0f172a'
    }
    return <button style={{ ...base, ...style }} {...props} />
}

# web/src/components/layout/PageLayout.tsx

import { PropsWithChildren } from 'react'
export default function PageLayout({ children }: PropsWithChildren) {
    return (
        <div style={{ minHeight: '100dvh', background: '#f8fafc', color: '#0f172a' }}>
            <header style={{ height: 56, borderBottom: '1px solid #e2e8f0', background: '#fff', display: 'flex', alignItems: 'center', padding: '0 16px', position: 'sticky', top: 0 }}>
                <h1 style={{ fontSize: 18, fontWeight: 700 }}>CRM</h1>
            </header>
            <main style={{ maxWidth: 900, margin: '0 auto', padding: 16 }}>{children}</main>
        </div>
    )
}

# web/src/App.tsx

import { Provider } from 'react-redux'
import { store } from './app/store'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import StatusPage from './pages/StatusPage'
import LoginPage from './pages/LoginPage'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/status" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/status" element={
            <ProtectedRoute>
              <StatusPage />
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </Provider>
  )
}

# web/src/main.tsx

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/index.css'


ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
)


# src/pages/LoginPage.tsx

import { FormEvent, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../app/store'
import { login } from '../features/auth/authSlice'

export default function LoginPage() {
  const dispatch = useDispatch<AppDispatch>()
  const { loading, error, token } = useSelector((s: RootState) => s.auth)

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
    </div>
  )
}

# src/pages/StatusPage.tsx

import { useEffect } from 'react'
import Button from '../components/ui/Button'
import PageLayout from '../components/layout/PageLayout'
import { useDispatch, useSelector } from 'react-redux'
import type { RootState, AppDispatch } from '../app/store'
import { checkStatus } from '../features/status/statusSlice'


export default function StatusPage() {
    const dispatch = useDispatch<AppDispatch>()
    const { api, db, cache, loading, error } = useSelector((s: RootState) => s.status)


    useEffect(() => { dispatch(checkStatus()) }, [dispatch])


    const Item = ({ label, ok }: { label: string; ok?: boolean }) => (
        <div style={{ padding: 12, borderRadius: 12, border: '1px solid #e2e8f0', background: ok ? '#ecfdf5' : '#fef2f2' }}>
            <span style={{ fontWeight: 600 }}>{label}: </span>
            <span>{ok ? 'OK' : 'ERROR'}</span>
        </div>
    )


    return (
        <PageLayout>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>Estado del backend</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Button onClick={() => dispatch(checkStatus())} disabled={loading}>Reintentar</Button>
                {loading && <span>Chequeando…</span>}
                {error && <span style={{ color: '#dc2626' }}>{error}</span>}
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
                <Item label="API" ok={api} />
                <Item label="DB" ok={db} />
                <Item label="Redis" ok={cache} />
            </div>
        </PageLayout>
    )
}

# vite-env.d.ts

/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_DEFAULT_TENANT?: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}

Te paso tambien el docker-compose que se encuentra en la raiz del proyecto entero 

# docker-compose.yml

services:
  backend:
    container_name: template_backend
    build:
      context: ./backend
      dockerfile: Dockerfile
    volumes:
      - ./backend/app:/app/app
      - ./backend/.env:/app/.env:ro
    ports:
      - "8080:8000"    # ⬅️ PUBLICA 8080 en el host -> 8000 en el contenedor
    environment:
      - API_PORT=8000
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started
    restart: always


  db:
    image: postgres:16-alpine
    container_name: template_db
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_DB=appdb
    ports:
      - "5432:5432"
    volumes:
      - db_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d appdb"]
      interval: 5s
      timeout: 5s
      retries: 10


  redis:
    image: redis:7-alpine
    container_name: template_redis
    ports:
      - "6379:6379"

  web:
    container_name: template_web
    build:
      context: ./web
      dockerfile: Dockerfile
    command: ["sh","-c","npm install && npm run dev -- --host 0.0.0.0"]
    ports:
      - "5173:5173"
    volumes:
      - ./web:/app
      - /app/node_modules
    depends_on:
      - backend

  crm:
    container_name: template_crm
    build:
      context: ./crm
      dockerfile: Dockerfile
    command: ["sh","-c","npm install && npm run dev -- --host 0.0.0.0"]
    ports:
      - "5174:5173"
    volumes:
      - ./crm:/app
      - /app/node_modules
    depends_on:
      - backend

volumes:
  db_data: