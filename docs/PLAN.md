# Plan de la plantilla

Único documento de estado. Lo terminado queda en Git y en los PR; acá va lo que sigue.

**Merge:** un agente puede hacer squash con la CI verde y, si el cambio tiene riesgo, con una revisión de contexto nuevo aprobada.

## Ahora
Nada en curso.

## Después
- [ ] Publicar una aplicación creada desde la plantilla y corregir lo que falte en [DEPLOYMENT](DEPLOYMENT.md).

## Ideas sin compromiso
- Volver a medir Java 25 con la próxima versión de Spring Boot. El resultado de hoy está en el [ADR 0001](adr/0001-base-tecnica.md).
- Dividir el bundle de React por ruta cuando una aplicación crezca; hoy pesa 214 kB comprimido.
