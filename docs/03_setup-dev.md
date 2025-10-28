# `docs/setup-dev.md`

```md
# Setup de desarrollo (Windows / PowerShell)

> Requisitos: Docker Desktop (WSL2), Git. Node 20+ opcional (solo si querés correr front fuera de Docker).

## 0) Repos
- Repo **microservicios** (donde viven `api-gateway`, `auth-service`, etc.).
- Repo **template** (`backend`, `web`, `crm`).

> Mantenerlos separados te permite reutilizar gateway/auth en todos los proyectos.

---

## 1) Levantar microservicios

En el repo de microservicios, asegurate de tener:
- `.env` con tus variables (Postgres, etc.).
- Claves RSA para auth-service en `./secrets/auth` (montadas como `/secrets`).

Arrancá:
```powershell
docker compose up -d --build


# Sanidad rápida:

# Auth-service
curl.exe -si http://localhost:8008/health
# Esperado: 200 + {"status":"ok","service":"auth-service","kid":"..."}

# Registrar (opcional, si aún no tenés usuario):

curl.exe -X POST "http://localhost:8008/auth/register" `
  -H "Content-Type: application/json" `
  --data "{\"username\":\"ric\",\"password\":\"123\",\"email\":\"ric@example.com\",\"full_name\":\"Ricardo\",\"tenant_slug\":\"proyecto-x\"}"

# Login directo:

curl.exe -X POST "http://localhost:8008/auth/token?tenant=proyecto-x" `
  -H "Content-Type: application/x-www-form-urlencoded" `
  --data "username=ric&password=123"

# 2) Configurar envs del template

En el repo del template, crear:

web/.env.development

VITE_API_URL=http://localhost:8000
VITE_DEFAULT_TENANT=proyecto-x

crm/.env.development

VITE_API_URL=http://localhost:8000
VITE_DEFAULT_TENANT=proyecto-x

backend/.env

API_PORT=8000
DATABASE_URL=postgresql://postgres:postgres@db:5432/appdb
