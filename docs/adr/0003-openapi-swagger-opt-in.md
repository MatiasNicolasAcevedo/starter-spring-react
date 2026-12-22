# ADR 0003 · OpenAPI y Swagger solo en local

**Estado:** aceptada.

## Contexto
La documentación interactiva ayuda a desarrollar y a mostrar la API, pero publicarla por defecto agranda la superficie expuesta.

## Decisión
- `APP_API_DOCS_ENABLED`, apagado por defecto, gobierna a la vez springdoc y el permiso de seguridad. `compose.yaml` lo enciende en local.
- Encendido con un origen que no sea HTTP loopback, la aplicación no arranca.
- Vive en `/api/docs/swagger-ui.html` y `/api/docs/openapi`. Las rutas por defecto de springdoc siguen denegadas.
- «Try it out» solo ofrece GET. La documentación no otorga permisos: cada llamada pasa por la seguridad normal.

## Alternativas
- **Publicarla con sesión:** acopla la documentación al login sin aportar confidencialidad.
- **Exportar el documento a un contenedor aparte:** no prueba el contrato que sirve la aplicación.

## Consecuencias
Para mostrar la API de una aplicación publicada hace falta otra decisión, por ejemplo versionar el documento generado.
