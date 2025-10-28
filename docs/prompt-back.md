Prompt para el equipo BACKEND

Objetivo
Proveer APIs REST bajo /api/v1/* (FastAPI) que consumirá el front vía API Gateway. El gateway valida JWT y reenvía headers multi-tenant/usuario.

0) Stack & servicios

FastAPI + SQLModel/SQLAlchemy.

Postgres (service db) y Redis (service redis) por docker-compose.

No validar JWT en backend: confiar en gateway.

Leer headers: x-user (sub), x-tenant (tenant).

1) Contrato con Gateway

Gateway valida RS256/JWKS (iss=auth-service, aud=api) y limita rate por (tenant, sub).

En rutas protegidas agrega:
x-user: <sub> y x-tenant: <tenant>.

Rutas de salud que deben existir:

GET /api/v1/health → {"status":"ok"}

GET /api/v1/db/health → {"db":"ok"}

GET /api/v1/cache/health → {"redis":"ok"}

2) Estructura recomendada
backend/app/
├─ main.py                 # create_app/load routers
├─ api/
│  └─ v1/
│     ├─ __init__.py
│     ├─ health.py        # /health, /db/health, /cache/health
│     ├─ customers.py     # ejemplo CRUD + scoping por tenant
│     └─ ...
├─ core/
│  ├─ config.py           # settings (pydantic-settings)
│  ├─ deps.py             # get_db, get_tenant(), get_user()
│  └─ security.py         # (si hiciera falta algo extra)
├─ db/
│  ├─ base.py             # SQLModel metadata
│  ├─ session.py          # engine/sessionmaker
│  └─ migrations/         # Alembic
└─ models/
   ├─ customer.py         # ejemplo
   └─ ...

3) Tenancy & roles (en backend)

Tenancy: todo dato scopeado por x-tenant (columna tenant o tenant_id o schema).

@router.get("/customers")
def list_customers(x_tenant: str = Header(...), db: Session = Depends(get_db)):
    return db.exec(select(Customer).where(Customer.tenant == x_tenant)).all()


Roles: Si necesitás reglas de negocio por rol:

Leer x-user y, si hace falta, consultar a auth-service (o cache local) por roles del usuario en ese tenant.

Alternativa: el front ya oculta UI por rol; el backend siempre valida server-side lo crítico.

4) Migraciones & datos

Alembic para schema (alembic init).

Modelo ejemplo Customer(id, tenant, name, ...).

Semillas opcionales por tenant para demo.

5) Redis: usos recomendados

Cache de lecturas públicas (con TTL).

Rate limiting específico de endpoints (si querés moverlo desde el gateway).

Locking/colas livianas.

6) Observabilidad

Logging estructurado (uvicorn + loggers propios).

Añadir middleware de request id y latencia.

En endpoints críticos, logs con {tenant, user, path, status, ms}.

7) Definición de Hecho (DoD)

Endpoints /health, /db/health, /cache/health funcionando.

CRUD ejemplo scopeado por x-tenant.

Migrations iniciales.

Tests manuales con token real vía gateway.

README corto de endpoints y ejemplos curl.

8) Pruebas rápidas

docker compose up -d (stack template).

curl :8080/api/v1/health (directo) y vía gateway con Bearer.

Dato multi-tenant: crear y listar con x-tenant inyectado por gateway (front o curl con token).