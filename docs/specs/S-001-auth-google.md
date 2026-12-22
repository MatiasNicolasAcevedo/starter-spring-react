# S-001 · Ingreso con Google, sesión y CSRF

**Estado:** implementada. **Decisiones:** [ADR 0002](../adr/0002-google-oidc-session-csrf.md) y [ADR 0004](../adr/0004-imagen-unica.md).

## Problema
Una persona necesita entrar con su cuenta de Google, ver que su sesión está activa y salir, sin que la SPA maneje credenciales ni tokens.

## Reglas
1. El login es una navegación completa a `/oauth2/authorization/google`. Spring Security resuelve Authorization Code, `state`, `nonce`, firma, emisor, audiencia y expiración en el backend. No hay validador propio.
2. Con una identidad válida se crea o recupera `app_user` por `(issuer, subject)`. Email y nombre pueden cambiar o faltar: nunca enlazan cuentas ni otorgan permisos. Dos altas simultáneas no duplican.
3. La sesión vive en memoria del backend, dura 30 minutos sin actividad y cambia de identificador al entrar. La cookie es `HttpOnly`, `SameSite=Lax` y `Secure` cuando el origen es HTTPS. Reiniciar el backend cierra las sesiones y conserva los usuarios.
4. Toda mutación exige el header `X-XSRF-TOKEN` con el valor de la cookie `XSRF-TOKEN`, incluido el logout. El token se renueva al entrar y al salir.
5. Los destinos son fijos: éxito a `/`, error o cancelación a `/login?error=authentication`. No se refleja ningún parámetro del proveedor.
6. `APP_PUBLIC_URL` es el único origen aceptado. Una petición a una ruta del servidor con otro host, esquema o puerto recibe 400.
7. El perfil `google` es el predeterminado y falla al arrancar sin credenciales. El perfil `local` usa un proveedor ficticio y solo arranca en HTTP loopback, así que no puede publicarse por error. Mezclar perfiles también impide el arranque.

## Contrato

| Método y ruta | Quién | Respuesta |
|---|---|---|
| GET `/oauth2/authorization/google` | Cualquiera | 302 al proveedor |
| GET `/login/oauth2/code/google` | Callback | 302 a `/` o a `/login?error=authentication` |
| GET `/api/v1/auth/me` | Con sesión | 200 `{"id","displayName","email","emailVerified"}`; sin sesión, 401 |
| GET `/api/v1/auth/csrf` | Cualquiera | 204 y cookie CSRF |
| POST `/logout` | CSRF válido | 204, sesión y cookies eliminadas; sin CSRF, 403 |

Los errores son `application/problem+json` en español. La API nunca redirige al proveedor. Las respuestas de autenticación llevan `Cache-Control: no-store`.

## Pantalla
`/login` ofrece «Continuar con Google» y un mensaje fijo ante un error. El encabezado muestra la persona activa y «Cerrar sesión». Un 401 con sesión previa borra los datos privados, avisa «La sesión terminó. Volvé a ingresar.» y no entra en bucle. Un 403 no simula un cierre de sesión. Al cambiar de persona no quedan datos de la anterior.

## Criterios de aceptación

| ID | Criterio | Prueba |
|---|---|---|
| AC-01 | Primer ingreso crea la persona; el segundo conserva su id; mismo email con otra identidad no se fusiona; la concurrencia no duplica | `IdentityServiceTest`, `IdentityServiceIT` |
| AC-02 | El protocolo completo por HTTP termina en una sesión nueva que sobrevive a una recarga | `OidcLoginIT`, `auth.spec.ts` |
| AC-03 | Sin sesión, 401 en JSON; una ruta no declarada sigue denegada | `SecurityConfigTest`, `AuthControllerTest` |
| AC-04 | Sin CSRF o con uno viejo, 403 | `OidcLoginIT`, `csrf.test.ts` |
| AC-05 | Después del logout la sesión vieja no sirve | `OidcLoginIT`, `auth.spec.ts` |
| AC-06 | `state`, `nonce`, firma, emisor, audiencia o expiración inválidos no crean usuario ni sesión | `OidcFailureIT` |
| AC-07 | Host o cabeceras falsificadas no cambian el origen ni debilitan las cookies | `PublicOriginIT` |
| AC-08 | Configuración inválida o perfiles mezclados impiden arrancar | `OidcProfileTest` |
| AC-09 | Un 401 limpia los datos privados; la persona siguiente no los ve | `AuthSession.test.tsx`, `ReferenceSession.test.tsx` |

## Fuera de alcance
Roles, invitaciones, contraseñas propias, tokens en el navegador, sesiones compartidas entre instancias y revocación en Google.
