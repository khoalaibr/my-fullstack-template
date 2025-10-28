# Arquitectura (v0.1)

Este template unifica **front público (web)**, **front CRM (crm)** y **backend** bajo un **API Gateway** y un **Auth-Service** externos (microservicios). Así podés replicar proyectos rápido, con autenticación, multi-tenant y ruteo centralizados.

## Diagrama (alto nivel)

[ web (5173) ] [ crm (5174) ]
\ /
\ /
---> API Gateway (8000) ---------------------------+
|
/auth ─────────► auth-service (exp: 8008 → interno 8000) |
/api ─────────► backend (template) (host 8080 → cont 8000)
/rag ─────────► rag-service (8001)
/geolocation ───► geolocation-service (8005)
/prediction ────► prediction-service (8002)
/trading ───────► trading-service (8004)
/prompt ────────► prompt-service (8007)
/websocket ─────► websocket-service (8003)


> Nota: los puertos host (8001, 8002, …) están expuestos solo para pruebas directas; **el front siempre consume el 8000 (gateway)**.

---

## Flujo de request

1. **Front (web/crm)** → `http://localhost:8000` (API Gateway).
2. Gateway detecta prefijo (`/auth`, `/api`, `/rag`, etc.) y **redirige** al microservicio.
3. Rutas no protegidas: `/auth/register`, `/auth/token`, `/health`.
4. Rutas protegidas:
   - El front manda `Authorization: Bearer <token>`.
   - El gateway valida **JWT RS256** contra el **JWKS** del auth (`/.well-known/jwks.json`), chequea `iss` y `aud`.
   - Aplica **rate limit** (default 20/min por usuario/tenant).  
   - Inyecta headers hacia el servicio destino:
     - `x-user: <sub>`
     - `x-tenant: <tenant>`
5. El backend (o el microservicio) responde → gateway → front.

---

## Autenticación y Tenancy

- **Registro**: `POST /auth/register` (JSON)
- **Login**: `POST /auth/token?tenant=<slug>` (`x-www-form-urlencoded`)
- **Claims** del token: `sub` (usuario), `tenant`, `roles`, `iss=auth-service`, `aud=api`, `exp`, `kid` (llave activa).
- El **Auth-Service** devuelve en `/health` algo como:
  ```json
  {"status":"ok","service":"auth-service","kid":"<key-id>"}

Ese kid identifica la clave pública del JWKS usada para RS256 (útil para rotaciones).

Multi-tenant:

El claim tenant viaja en el JWT.

El gateway lo reenvía como x-tenant al backend.

Tu backend puede leer x-tenant para aplicar aislamiento (por schema, por columna tenant_id, etc.).

En dev, solemos usar VITE_DEFAULT_TENANT=proyecto-x en los frontends.

API Gateway (contrato)

Unprotected (exact match):
/auth/register, /auth/token, /health

# Validación JWT:

AUTH_JWKS_URL (p.ej. http://auth-service:8000/.well-known/jwks.json)
JWT_ISSUER=auth-service
JWT_AUDIENCE=api

# Ruteo por prefijo (vars de entorno):

/auth → AUTH_SERVICE_URL
/api → BACKEND_SERVICE_URL (en tu setup: http://host.docker.internal:8080/api)

opcionales: RAG_SERVICE_URL, GEOLOCATION_SERVICE_URL, TRADING_SERVICE_URL, PREDICTION_SERVICE_URL, PROMPT_SERVICE_URL, WEBSOCKET_SERVICE_URL

Headers añadidos:

x-user, x-tenant (solo en rutas protegidas)
Rate limit: in-memory (20/min). En producción con múltiples réplicas, usar Redis (ver abajo).

# Redis (en el template) — ¿para qué?

Aunque el template hoy no lo usa “a full”, lo dejamos listo porque te habilita:
Cache de respuestas caras (FastAPI + aiocache/redis).
Rate-limiting distribuido (si escalás el gateway).
Pub/Sub para WebSockets/notificaciones.
Colas de tareas (RQ/Celery) para trabajos asíncronos.
Blacklist de tokens (si quisieras revocación puntual).

Lo documentamos como opt-in por proyecto para mantener el template liviano.

# Puertos y convención

Gateway: 8000 (front siempre apunta acá)
Auth-Service: 8008 expuesto para pruebas (:8008 → cont :8000)
Backend (template): 8080 host → 8000 contenedor
web: 5173
crm: 5174

# Seguridad y buenas prácticas

RS256 + JWKS en Auth-Service. Mostrar kid en /health ayuda a verificar rotaciones.
Issuer/Audience estrictos: auth-service / api.
Unprotected mínimo: solo /auth/register, /auth/token, /health.
No llamar servicios internos directo desde front; siempre vía gateway.
Para escalar gateway: rate-limit en Redis y health checks de upstreams.

