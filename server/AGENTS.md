# AGENTS · server

Java 21, Spring Boot 4, Maven Wrapper, PostgreSQL 18 y Flyway. Con JDK 21 y Docker abierto, desde `server/`:

- `./mvnw spotless:apply` formatea. `./mvnw test` corre unitarias y slices en segundos.
- `./mvnw verify "-Dit.test=ReferenceItemIT" "-Djacoco.skip=true"` corre una sola integración. `./mvnw verify` corre todo.

## Estructura

Un paquete por feature con `web/`, `application/` y `persistence/`. [reference](src/main/java/com/example/starter/reference) es el ejemplo a copiar: controller fino, servicio transaccional, DTOs `record`, consultas por dueño y sus pruebas. Una feature no usa el repositorio de otra: le pide a su servicio.

## Reglas que no se ven en el código

- El dueño sale de `LocalOidcUser.identity().id()`, nunca del body, un parámetro o un claim. Recurso ajeno e inexistente responden el mismo 404.
- `SecurityConfig` deniega todo por defecto. Cada endpoint nuevo se abre ahí con método y ruta exactos.
- `SpaRoutes` lista los prefijos del servidor; el resto del origen es de React. Un prefijo nuevo del servidor se agrega también en `client/vite.config.ts`.
- Errores como ProblemDetail en español, sin detalles internos. 401 sin sesión, 403 sin permiso o CSRF, 400 con `errors[{field,message}]`.
- `Clock` inyectado, instantes en UTC, UUID v7. La base respalda unicidad e integridad con constraints.
- Esquema solo por Flyway en `db/migration/V<n>__<slug>.sql`; Hibernate valida.
- Slices de seguridad: `@WebMvcTest` con `@Import(SecurityConfig.class)`. `oidcLogin()` prueba permisos, no el protocolo; eso lo cubre `OidcLoginIT`.
- La imagen PostgreSQL de las pruebas es la de `compose.yaml`.
