# Desarrollo

## Requisitos
Docker con Compose y Node 24 o mayor. JDK 21 solo para correr pruebas del backend o levantarlo desde el IDE. Todo funciona igual en Windows, macOS y Linux.

## Levantar

| Quiero | Comando | URL |
|---|---|---|
| Ver la aplicación | `docker compose up --build` | http://localhost:8080 |
| Programar el frontend | `npm run dev` | http://localhost:5173 |
| Programar el backend en el IDE | `npm run dev -- --ide` y correr `ServerApplication` con el perfil `local` | http://localhost:5173 |
| Probar la API | Con la aplicación levantada | http://localhost:8080/api/docs/swagger-ui.html |

El login local es ficticio: escribir cualquier usuario y confirmar. Cada nombre es una persona distinta, útil para probar permisos. Los datos quedan en un volumen; `docker compose down` los conserva y `docker compose down --volumes` los borra.

Después de cambiar el backend con `npm run dev`, repetir el comando reconstruye la imagen. Para iterar seguido conviene la opción `--ide`.

Con otro proyecto ocupando los puertos, copiar `.env.example` a `.env` y cambiarlos. Con `--ide`, si se cambia `DB_PORT` u `OIDC_PORT`, definirlos también en el IDE.

### Google real
1. En Google Cloud crear un cliente OAuth de tipo «Aplicación web» con la URI de redirección `http://localhost:8080/login/oauth2/code/google`.
2. Completar en `.env` el perfil `google` y las dos credenciales. Ese archivo no se versiona.
3. `docker compose up --build`.

## Probar

| Momento | Qué correr |
|---|---|
| Mientras se programa | Solo la prueba afectada, desde `client/` o `server/` |
| Al terminar | `npm run check` y el E2E del flujo con `npm run e2e -- --grep "texto"` |
| En el PR | Nada: la CI corre todo en paralelo |

`npm run check` mira qué cambió respecto de `main` y verifica esas capas a la vez. Para acotar la integración: `npm run check -- server "-Dit.test=ReferenceItemIT" "-Djacoco.skip=true"`. Las comillas hacen falta en PowerShell.

Los E2E levantan la imagen real en un proyecto Compose aparte, en los puertos 18080 y 18090, y lo borran al final. Con `--keep` queda levantado para repetir más rápido. El reporte de un fallo queda en `e2e/playwright-report`.

Cobertura: la feature de ejemplo exige 80 % de líneas y 70 % de ramas en su lógica. No hay un mínimo global, para no escribir pruebas solo por el número.

## Quitar la feature de ejemplo
Conviene hacerlo cuando la primera feature propia ya funciona y copió lo que necesitaba.

1. Borrar `reference/` del backend y sus pruebas, `client/src/features/reference/`, `client/src/test/msw/referenceBackend.ts` y `e2e/tests/reference.spec.ts`.
2. Quitar sus rutas de `SecurityConfig`, la ruta en `AppRoutes.tsx`, el enlace en `AppShell.tsx` y los casos que la mencionan en `SecurityConfigTest`, `SpaConfigurationTest` y `OpenApiContractIT`.
3. Mover sus umbrales de cobertura en `server/pom.xml` y `client/vite.config.ts` a la feature nueva.
4. Si ninguna base tiene aplicada `V2__create_reference_item.sql`, borrarla. Si ya se aplicó, dejarla y eliminar la tabla con una migración nueva.
5. `npm run check -- all`.

## Problemas conocidos

| Síntoma | Causa y arreglo |
|---|---|
| 400 «Solicitud inválida» en `/api` o en el login | La URL del navegador no coincide con `APP_PUBLIC_URL`. Usar `localhost`, no `127.0.0.1`, y el puerto que indica el comando |
| `port is already allocated` | Otro proyecto usa el puerto. Cambiarlo en `.env` |
| `password authentication failed` | El volumen se creó con otra contraseña. Volver a la anterior o borrar el volumen si los datos no importan |
| PowerShell dice que `npm.ps1` no se puede cargar | La política de ejecución bloquea scripts. Usar `npm.cmd` en lugar de `npm` |
| `spotless:check` falla | `./mvnw spotless:apply` desde `server/` |
| Las `*IT` no encuentran Docker | Abrir Docker Desktop |
