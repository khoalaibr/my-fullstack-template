1) Claims & headers

JWT (emitido por auth-service):
sub (username), tenant, roles[], iss="auth-service", aud="api", exp, kid.

Gateway (en rutas protegidas) añade:

x-user: <sub>

x-tenant: <tenant>

2) Roles sugeridos

owner: dueño del tenant; puede asignar roles, invitar usuarios.

admin: administración / gestión avanzada (puede ver todo dentro del tenant).

member: uso estándar.

El auth-service guarda membresías (tenant_user) y su role. Para el primer usuario de un tenant ⇒ owner.

3) Frontend: guardas de UI
// features/auth/roles.ts
export type Role = 'owner' | 'admin' | 'member'

export const hasRole = (roles: string[] | undefined, needed: Role | Role[]) => {
  const set = new Set((roles ?? []).map(r => r.toLowerCase()))
  const req = Array.isArray(needed) ? needed : [needed]
  return req.some(r => set.has(r))
}

// Ejemplo uso:
if (!hasRole(user.roles, ['admin','owner'])) return <NoAccess />


ProtectedRoute exige token.

RequireRole (HOC) para declarar acceso por componente o ruta.

4) Backend: validaciones server-side

Siempre leer x-tenant para filtrar.

Si un endpoint requiere rol, strategy:

Consultar auth-service (GET /auth/members o endpoint de verificación) o

Mantener cache corto en el backend (Redis) con roles por (tenant,user).

Nunca confiar solo en ocultar UI: validar en servidor.

5) Endpoints del auth-service relevantes (ejemplo)

POST /auth/register

POST /auth/token?tenant=...

GET /auth/members (lista de usuarios del tenant)

PATCH /auth/members/{username}/role?tenant=... (cambio de rol; requiere owner)

POST /auth/switch-tenant?tenant=... (si implementado; devuelve nuevo token con otro tenant)

Ajustar según tu implementación actual.

6) Patrón de BD multi-tenant

Por columna: toda tabla tiene tenant o tenant_id y se filtra en cada query.

Por schema (avanzado): un schema por tenant; mayor aislamiento pero más complejo.

Por DB (enterprise): costos y operativa mayores.

Para el template: columna tenant por simplicidad y velocidad.

7) Errores típicos

Front pegando a :8080 directo: revisar VITE_API_URL.

Cambiar .env sin reiniciar front: Vite cachea ⇒ reiniciar contenedor.

Backend sin filtrar por x-tenant: fuga de datos entre tenants (grave).