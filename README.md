Nombre: my-fullstack-template
Stack: React + Redux Toolkit (web & crm) • FastAPI (backend) • Docker Compose • Integra API Gateway & Auth-Service externos (microservicios)

🧱 Estructura
my-fullstack-template/
├─ backend/
│  ├─ app/
│  │  └─ ... (FastAPI)
│  ├─ .env                  # env del backend (montado en /app/.env)
│  └─ Dockerfile
├─ web/
│  ├─ src/                  # React (sitio público)
│  ├─ .env.development      # Vite (dev) → VITE_API_URL, etc.
│  └─ Dockerfile
├─ crm/
│  ├─ src/                  # React (CRM)
│  ├─ .env.development      # Vite (dev) → VITE_API_URL, etc.
│  └─ Dockerfile
├─ docker-compose.yml       # orquesta backend + web + crm
└─ README.md

🔌 Dependencias externas

Este template no incluye el API Gateway ni el Auth-Service adentro. Se integran desde tu repo de microservicios:

Gateway en http://localhost:8000

Auth-Service detrás del gateway (/auth/*) y/o directo (p.ej. http://localhost:8008 para pruebas)

Decisión de diseño: todos los frontends apuntan al Gateway (no al backend directo). Así tenés auth, rate-limit, auditoría y multi-tenant centralizados.

⚙️ Requisitos

Docker Desktop (Windows/macOS/Linux)

Node 20+ si querés correr front fuera de Docker (opcional)

Git

🚀 Arranque rápido (dev)

Levantá microservicios (gateway + auth) en su repo:

docker compose up -d --build


Levantá el template:

docker compose up -d --build


Abrí:

Web: http://localhost:5173

CRM: http://localhost:5174

Backend (directo | solo para debug): http://localhost:8080/api/v1/health → {"status":"ok"}

🔐 Autenticación (multi-tenant)

Login: POST /auth/token?tenant=<slug> (x-www-form-urlencoded)

Registro: POST /auth/register (JSON)

Uso: Todas las llamadas protegidas deben llevar Authorization: Bearer <token> y pasan por el gateway (prefijo /api, /trading, etc.). El gateway valida JWT (RS256), aplica rate-limit y reenvía al servicio.

.env de los frontends (Vite)

web/.env.development y crm/.env.development:

VITE_API_URL=http://localhost:8000
VITE_DEFAULT_TENANT=proyecto-x


Vite carga variables en build/dev. Para producción, usá .env.production.

Axios baseURL

src/services/api.ts:

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 15000,
})

Login thunk (CRM)

src/features/auth/authSlice.ts (resumen):

const body = new URLSearchParams()
body.set('username', cred.username)
body.set('password', cred.password)

const { data } = await api.post(
  `/auth/token?tenant=${encodeURIComponent(cred.tenant ?? import.meta.env.VITE_DEFAULT_TENANT)}`,
  body.toString(),
  { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
)

🧪 Sanity checks

curl http://localhost:8008/health → 200

Login directo a auth (POST) → devuelve token

Login por gateway (POST) → devuelve token

GET /api/v1/health con Authorization: Bearer → 200

CRM: login OK (request a :8000, no :8080) → /status OK

🧭 Flujo de desarrollo

Diseñador entrega HTML/figma → construís páginas en web y crm.

Endpoints nuevos en backend (FastAPI).

Front consume siempre vía Gateway (VITE_API_URL).

Si un proyecto necesita IA / trading / geolocalización / RAG, usás los prefijos del gateway (/prediction, /trading, /geolocation, /rag, /prompt, etc.).

🧩 Config de puertos

Gateway: 8000 (externo)

Backend (template): 8080:8000 (host:contenedor)

Web: 5173

CRM: 5174

Para cambiar el puerto del backend, ajustá el mapeo en docker-compose.yml y si tenés algo referenciando http://localhost:8080 (solo para debug) actualizalo. Los frontends no deben apuntar al 8080, siempre al 8000.

🧰 Comandos útiles
# Ver logs live de web y crm
docker compose logs -f --tail=200 web crm

# Reconstruir solo CRM (para releer .env)
docker compose rm -sf crm
docker compose up -d --build crm

# Reiniciar todo
docker compose down && docker compose up -d --build

🐞 Troubleshooting

Login pega a :8080 → el CRM está leyendo un env viejo. Solución:

asegurar crm/.env.development con VITE_API_URL=http://localhost:8000

no definir environment: VITE_API_URL en compose

recrear el contenedor: docker compose rm -sf crm && docker compose up -d --build crm

“Method Not Allowed” en /auth/token → hiciste GET. Debe ser POST con x-www-form-urlencoded.

CORS → el gateway ya permite http://localhost:5173,5174. Si agregás host/puerto nuevo, sumalo a CORS_ORIGINS.




# PROBLEMAS QUE TUVE CON el puerto que me cacheaba:

# Ver qué está usando Vite realmente:
docker compose -f docker-compose.yml exec crm sh -lc 'printenv VITE_API_URL || echo UNSET'

# Si está mal, recrear:
docker compose -f docker-compose.yml up -d --build --force-recreate crm
