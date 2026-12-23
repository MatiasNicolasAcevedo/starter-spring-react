# ADR 0002 · Google OIDC con sesión en el backend

**Estado:** aceptada. El empaquetado con proxy que describía al principio lo reemplazó [ADR 0004](0004-imagen-unica.md).

## Contexto
La SPA y la API comparten origen. Hace falta identificar personas sin guardar contraseñas ni exponer tokens al navegador.

## Decisión
- Spring OAuth2 Client resuelve Authorization Code con Google. Los tokens del proveedor no salen del backend.
- La identidad local es `(issuer, subject)`. Ningún permiso sale de un claim, un dominio o un email.
- Sesión en memoria, con cookie `HttpOnly` y `SameSite=Lax`, y CSRF con `csrf.spa()` de Spring Security.
- `APP_PUBLIC_URL`, validado al arrancar, fija el callback y las cookies. Con `forward-headers-strategy: framework`, Spring reconstruye la petición desde el proxy TLS del hosting y `PublicOriginFilter` rechaza la que no coincide con ese origen.
- El perfil `local` reemplaza a Google por un proveedor ficticio que habla el protocolo real. Solo arranca en HTTP loopback.

## Alternativas
- **JWT en el navegador:** suma almacenamiento, renovación y revocación de credenciales en JavaScript sin necesidad, porque hay un solo origen y un solo backend.
- **Solo `SameSite`:** no reemplaza la protección CSRF.
- **Redis para sesiones:** útil con varias instancias; acá hay una.
- **Simular el login en los E2E:** no probaría callback, cookies ni `nonce`.

## Consecuencias
Un reinicio o un despliegue cierra las sesiones. Escalar a varias instancias pide sesiones compartidas. Al salir o recibir un 401, la SPA tiene que vaciar su cache privada, y hay pruebas para eso. Un callback fallido también cierra la sesión previa: evita reutilizarla, a costa de permitir un cierre forzado desde otro sitio.
