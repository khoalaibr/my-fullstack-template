# Frontend (web & crm) – Docs del Template v1

> **Objetivo**: dejar un front base sólido, repetible y fácil de mantener para múltiples proyectos. Este documento cubre **web** (público) y **crm** (privado), cómo se conectan al **API Gateway**, variables de entorno, flujos de login/registro y pruebas rápidas.

---

## 1) Arquitectura rápida

* **web**: sitio público (Vite + React + Redux Toolkit + Tailwind). Corre en `http://localhost:5173`.
* **crm**: panel privado (Vite + React + Redux Toolkit + Tailwind). Corre en `http://localhost:5174`.
* **API Gateway**: punto de entrada a los microservicios y al backend. Corre en `http://localhost:8000`.

  * Expone `/auth/*` (registro/login vía **auth-service**)
  * Expone `/api/*` (endpoints del **backend**)

**Flujo típico**: el front habla **siempre** con `http://localhost:8000` (gateway). Para endpoints de app usa `/api/...`; para autenticación usa `/auth/...`.

---

## 2) Estructura de carpetas (web)

```
web/
├─ Dockerfile.dev
├─ package.json
├─ tsconfig.json
├─ vite.config.ts
├─ postcss.config.js
├─ tailwind.config.ts
├─ index.html
└─ src/
   ├─ app/              # store de Redux (configureStore)
   ├─ assets/           # imágenes, íconos, etc.
   ├─ components/
   │  ├─ layout/        # PageLayout, etc.
   │  └─ ui/            # UI atómica (Button, Input, etc.)
   ├─ features/
   │  ├─ auth/          # slice de login/logout
   │  └─ status/        # slice que chequea salud del backend/redis/db
   ├─ hooks/            # hooks compartidos (p.ej. useTypedSelector)
   ├─ pages/            # páginas (LoginPage, StatusPage, RegisterPage)
   ├─ services/         # axios api: baseURL + interceptores
   ├─ styles/           # Tailwind entrypoint (index.css)
   ├─ App.tsx           # rutas de React Router
   ├─ main.tsx          # bootstrap de React
   └─ vite-env.d.ts     # tipos para env Vite
```

> **crm/** mantiene la misma organización para facilitar copia/pega entre apps.

---

## 3) Variables de entorno (Vite)

Ambas apps leen **solo** variables prefijadas con `VITE_` en tiempo de build/dev:

* `VITE_API_URL` → URL del API Gateway. En desarrollo: `http://localhost:8000`
* `VITE_DEFAULT_TENANT` → tenant por defecto en formularios (ej: `proyecto-x`).

**Dónde definirlas** (recomendado):

* `web/.env` y `web/.env.development`
* `crm/.env` y `crm/.env.development`

Ejemplo (`web/.env.development`):

```
VITE_API_URL=http://localhost:8000
VITE_DEFAULT_TENANT=proyecto-x
```

> En Docker, también podés inyectarlas vía `docker-compose.yml` con `env_file` o `environment`. Si cambias valores, reiniciá el contenedor del front para que Vite los tome.

---

## 4) Cliente HTTP y auth

**`src/services/api.ts`** crea un `axios` con:

* `baseURL = VITE_API_URL`
* Interceptor de request → si hay `localStorage.token`, agrega `Authorization: Bearer ...`
* Interceptor de response → si recibe `401`, limpia token y redirige a `/login`

**Login flow** (`features/auth/authSlice.ts`):

1. Envío `POST /auth/token?tenant=<slug>` con `Content-Type: application/x-www-form-urlencoded`.
2. Si ok, guardamos `access_token` en `localStorage` y en el estado.
3. Rutas protegidas usan `<ProtectedRoute>` para chequear si hay token.

**Registro** (opcional en cada app):

* Página `RegisterPage` envía `POST /auth/register` al Gateway con `{ username, password, email, full_name, tenant_slug }`.

---

## 5) Rutas principales

* `GET /status` (web + crm): muestra salud del backend (`/api/v1/health`, `/api/v1/db/health`, `/api/v1/cache/health`).
* `GET /login` (web + crm): formulario usuario/contraseña + **tenant**.
* `GET /register` (opcional): alta de usuario (tenant-aware).

> Nota: `/status` es **protegida** en `crm` y puede ser pública o protegida en `web` según el proyecto. En el template, `web` la deja accesible tras login.

---

## 6) Endpoints útiles (dev)

* **Gateway**: `http://localhost:8000`

  * Salud del gateway: `GET /health`
  * Swagger auth (proxyeado): `GET /auth/docs`
  * Swagger backend (proxyeado): `GET /api/docs`
* **web**: `http://localhost:5173`
* **crm**: `http://localhost:5174`

---

## 7) Pruebas rápidas

### A. Registro (Gateway)

**curl**

```
curl -X POST "http://localhost:8000/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "ric_test",
    "password": "supersegura",
    "email": "ric@test.com",
    "full_name": "Ricardo Test",
    "tenant_slug": "proyecto-x"
  }'
```

### B. Login (Gateway) → token

```
curl -X POST "http://localhost:8000/auth/token?tenant=proyecto-x" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=ric_test&password=supersegura"
```

### C. Probar backend con el token

```
curl -H "Authorization: Bearer <TOKEN>" http://localhost:8000/api/v1/health
```

### D. Desde el front

* `http://localhost:5173/register` → crear usuario (si activaste la página)
* `http://localhost:5173/login` → iniciar sesión y navegar a `/status`
* `http://localhost:5174/login` → lo mismo para CRM

---

## 8) StatusPage y Redis

`StatusPage` llama a 3 endpoints del backend (vía Gateway):

* `/api/v1/health` → API ok
* `/api/v1/db/health` → DB ok
* `/api/v1/cache/health` → Redis ok

**¿Para qué Redis en el template?**

* Cacheo simple (ej. resultados costosos de lectura pública)
* Session store / rate limiting (si querés moverlo del Gateway)
* Colas ligeras con streams (en proyectos chicos)

> En el template lo usamos para un **health check** realista y dejar preparada la infraestructura para cache/session si el proyecto lo exige.

---

## 9) Buenas prácticas para duplicar proyectos

1. Crear nuevo repo desde el template.
2. Ajustar `.env` de **web** y **crm** (al menos `VITE_API_URL` y `VITE_DEFAULT_TENANT`).
3. Si cambian puertos del backend/gateway, actualizar `docker-compose.yml` y **reiniciar**.
4. Mantener slices por dominio (auth, status, usuarios, etc.).
5. Agregar páginas nuevas siguiendo el patrón `pages/` + rutas en `App.tsx`.

---

## 10) Problemas comunes y fixes

* **El front pega a `http://localhost:8080`**: Vite cacheó env. Reiniciar contenedor del front.
* **`401` tras login**: token expirado o faltante → se limpia y se redirige a `/login` automáticamente.
* **`404` al pegarle a `/api/v1/…`**: verificar que `BACKEND_SERVICE_URL` del Gateway apunte al prefijo correcto (`.../api`).
* **Swagger no muestra lo esperado**: confirmar `/auth/docs` y `/api/docs` desde Gateway (no desde los contenedores directos).

---

## 11) Roadmap corto (frontend)

* **Style Guide**: página con componentes base (botones, inputs, tarjetas, tablas) listos para copiar.
* **Hook `useTypedSelector`**: tipado estricto de `useSelector`.
* **Módulo de roles**: condicionar UI por claims (`roles` del JWT) y/o flags del backend.
* **CI check**: lints + typecheck en PRs para los dos fronts.

---

## 12) Anexos

### 12.1 Hook `useTypedSelector`

```ts
// src/hooks/useTypedSelector.ts
import { TypedUseSelectorHook, useSelector } from 'react-redux'
import type { RootState } from '@/app/store'
export const useTypedSelector: TypedUseSelectorHook<RootState> = useSelector
```

### 12.2 ProtectedRoute (patrón)

```tsx
import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem('token')
  if (!token) return <Navigate to="/login" replace />
  return children
}
```

---

> Cualquier ajuste que detectes en tu estructura real (nombres de carpetas/archivos), lo incorporamos aquí para mantener este doc como **fuente de verdad** del template.
