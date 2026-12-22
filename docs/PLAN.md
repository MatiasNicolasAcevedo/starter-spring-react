# Plan de la plantilla

Único documento de estado. Lo terminado queda en Git y en los PR; acá va lo que sigue.

**Merge:** un agente puede hacer squash con la CI verde y, si el cambio tiene riesgo, con una revisión de contexto nuevo aprobada.

## Ahora
- [ ] Revisar y mergear la simplificación de la plantilla: imagen única, CI con pruebas reales y harness liviano.

## Después
- [ ] Pasar a Java 25 LTS y reemplazar CDS por la caché AOT. Medir el arranque antes y después.
- [ ] Publicar una aplicación creada desde la plantilla y corregir lo que falte en [DEPLOYMENT](DEPLOYMENT.md).

## Ideas sin compromiso
- Dividir el bundle de React por ruta cuando una aplicación crezca; hoy pesa 214 kB comprimido.
