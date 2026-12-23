---
name: publicar
description: Revisar con contexto nuevo, abrir el PR y llevarlo a CI verde. Usar cuando un cambio ya funciona y falta entregarlo.
---

# Publicar un cambio

1. Actualizar `docs/PLAN.md` y, solo si cambió el contrato, la spec o la arquitectura. Revisar el diff completo: sin secretos, datos reales ni restos.
2. **Revisión.** Si el cambio toca seguridad, permisos, migraciones o más de una capa, pedirla a un agente con contexto nuevo. En Claude Code, `/code-review` o un subagente; en Codex, `/review`. Darle la spec y el diff, no la conversación. Pedirle solo errores de comportamiento, seguridad, contrato o pruebas que no prueban; el estilo ya lo cubren las herramientas. Corregir lo real y no abrir otra ronda salvo que la corrección sea grande.
3. Commit convencional en inglés con rutas explícitas, push y PR con la plantilla. En pruebas, escribir lo que se corrió y su resultado; lo que no se probó, decirlo.
4. Si la CI falla, leer el log del job, reproducir solo esa prueba y arreglar la causa. No reintentar a ciegas.
5. Con la CI verde, merge por squash si la persona lo pidió o lo dejó autorizado en `docs/PLAN.md`; si no, avisar que está listo.

Desplegar a producción es un paso aparte: `docs/DEPLOYMENT.md`.
