# Arquitectura

Monolito modular: Spring Boot sirve la API y la SPA de React desde un solo origen y guarda en PostgreSQL.

```text
navegador ──► proxy TLS del hosting ──► contenedor de la aplicación ──► PostgreSQL
                                        ├─ /            React compilado
                                        ├─ /api/v1      REST con sesión y CSRF
                                        └─ /login/oauth2 Google OIDC
```

## Backend

`com.example.starter` se organiza por feature:

| Paquete | Responsabilidad |
|---|---|
| `identity` | Usuario local por emisor y sujeto |
| `security` | Login OIDC, sesión, CSRF, origen público y permisos por ruta |
| `reference` | Feature de ejemplo, separada en `web`, `application` y `persistence` |
| `system` | Nombre y versión de la aplicación |
| `shared` | Errores ProblemDetail y reloj |
| `web` | Archivos estáticos y rutas de la SPA |

El controller traduce HTTP y delega. El servicio decide reglas y permisos y abre la transacción. El repositorio filtra por dueño en la misma consulta. Ninguna entidad JPA sale por HTTP.

## Una petición, de punta a punta

1. `ForwardedHeaderFilter` de Spring reconstruye esquema y host desde el proxy, y `PublicOriginFilter` rechaza lo que no sea `APP_PUBLIC_URL`.
2. Spring Security exige sesión y, en las mutaciones, CSRF. Lo no declarado en `SecurityConfig` queda denegado.
3. El controller valida el body y toma el dueño de la sesión.
4. El servicio aplica las reglas y responde un DTO o un ProblemDetail.
5. El cliente valida la respuesta con Zod y TanStack Query la guarda bajo la identidad activa.

## Frontend

`app` arma router, tema y providers. Cada feature tiene su API, hooks, pantallas y pruebas. `services/http.ts` es el único `fetch`: agrega CSRF, convierte errores en tipos y publica los 401. `AuthSessionProvider` es el único que interpreta ese aviso y vacía los datos privados.

## Datos

Flyway aplica las migraciones al arrancar y Hibernate las valida. Los instantes son `TIMESTAMPTZ` en UTC. Las reglas de unicidad e integridad también están en la base.

## Salud

`GET /actuator/health/readiness` responde 200 solo si la aplicación y la base están disponibles, sin detalles. Es la sonda para el hosting. El resto de Actuator está denegado.

## Decisiones

- [0001 · Base técnica](adr/0001-base-tecnica.md)
- [0002 · Google OIDC con sesión en el backend](adr/0002-google-oidc-session-csrf.md)
- [0003 · OpenAPI solo en local](adr/0003-openapi-swagger-opt-in.md)
- [0004 · Una sola imagen](adr/0004-imagen-unica.md)
- [0005 · Harness de agentes liviano](adr/0005-harness-agil.md)

Contratos: [S-001 ingreso y sesión](specs/S-001-auth-google.md) y [S-003 elementos de referencia](specs/S-003-reference-items.md).
