Prompt para el equipo FRONTEND (Web + CRM)

Objetivo
Construir features sobre un template Vite/React/TS/Redux/Tailwind (dos apps: web y crm) consumiendo SIEMPRE el API Gateway (http://localhost:8000) con auth RS256/JWKS, multi-tenant y roles.

0) Stack & reglas base

React 18 + TypeScript + Vite.

Redux Toolkit (/src/app/store.ts; slices por dominio en /src/features/*).

Tailwind (utilidades puras; sin CSS custom salvo excepciones).

Navegación con React Router 6+.

Cliente HTTP centralizado en /src/services/api.ts (axios + interceptors).

Prohibido llamar servicios internos por fuera del gateway.

1) Estructura de carpetas (respetar)
src/
├─ app/                # configureStore, tipos RootState/AppDispatch
├─ assets/             # estáticos
├─ components/
│  ├─ layout/          # PageLayout, Header, Sidebar
│  └─ ui/              # Button, Input, Select, Badge, Modal...
├─ features/
│  ├─ auth/            # authSlice, role utils (guardas)
│  ├─ status/          # statusSlice (api/db/redis)
│  └─ <dominio>/       # slices por dominio (ej: customers, listings, etc.)
├─ hooks/
│  ├─ useTypedSelector.ts
│  └─ useAuth.ts       # (recomendado) decodifica JWT y expone {user, tenant, roles}
├─ pages/
│  ├─ LoginPage.tsx
│  ├─ RegisterPage.tsx           # opcional
│  ├─ StatusPage.tsx
│  ├─ StyleGuidePage.tsx         # catálogo UI
│  └─ <dominio>/*.tsx
├─ services/
│  └─ api.ts           # axios + baseURL + interceptors + limpieza token expirado
├─ styles/
│  └─ index.css        # @tailwind base/components/utilities
├─ App.tsx
├─ main.tsx
└─ vite-env.d.ts

2) Variables de entorno (Vite)

VITE_API_URL → http://localhost:8000 (gateway).

VITE_DEFAULT_TENANT → ej. proyecto-x.

Guardar en web/.env(.development) y crm/.env(.development) (hay .env.example).
⚠️ Cambiás .env ⇒ reiniciás el contenedor del front (Vite cachea).

3) Autenticación, Tenants y Roles

Login: POST /auth/token?tenant=<slug> (x-www-form-urlencoded).
Guardar access_token en localStorage y estado auth.

Registro (opcional): POST /auth/register con { username, password, email, full_name, tenant_slug }.

Claims JWT: sub, tenant, roles[], iss=auth-service, aud=api, exp, kid.

Guardas:

ProtectedRoute: exige token.

withRole('admin' | 'owner' | 'member') (HOC o hook) para restringir UI por rol.

useAuth() recomendado para exponer { user, tenant, roles, hasRole }.

4) UI y estilos

Tailwind siempre: utilidades (flex, grid, gap, rounded-2xl, shadow-sm, ring-1, etc.).

Componentes base en components/ui (Button, Input, etc.). Reutilizar.

Página StyleGuidePage: catálogo de botones, inputs, cards, modales, tablas responsivas.

5) Cliente HTTP (services/api.ts)

baseURL = VITE_API_URL.

Interceptor request: agrega Authorization: Bearer <token>.

Interceptor response: ante 401 ⇒ limpiar token + window.location = '/login'.

Limpieza de token expirado al boot (parseo exp del JWT).

6) Flujo típico

Usuario entra a /login (tenant por defecto desde env).

authSlice.login pide token al gateway, guarda en localStorage.

Navegación a páginas protegidas (/status, etc.).

Todas las llamadas HTTP pasan por api (axios) ⇒ gateway ⇒ backend.

7) Definición de Hecho (DoD)

Tipado TS estricto (sin any “rápidos”).

Slices por dominio + thunks para IO.

UI con Tailwind, sin estilos inline (salvo excepciones mínimas).

Guardas de rol aplicadas donde corresponda.

.env no comiteado (usar .env.example).

QA manual: login, /status (api/db/redis OK), 401 redirige a /login.

8) Git & PRs

Convencional commits (feat/fix/chore/docs/refactor).

PR con descripción, screenshots de UI y pasos de prueba.

No mezclar refactors grandes con features.

9) Tareas iniciales para el equipo

 Implementar StyleGuidePage completa.

 Refactor de LoginPage a Tailwind (inputs, errores, loading).

 Crear useAuth y withRole/RequireRole.

 Agregar RegisterPage (opcional).

 Crear un módulo de ejemplo (ej: customers) con tabla + CRUD dummy (hits a backend) y guardas por rol.