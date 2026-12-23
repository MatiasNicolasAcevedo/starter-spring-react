---
name: spec
description: Escribir la spec corta de una capacidad nueva y dividirla en tareas. Usar antes de implementar algo que cambia datos, permisos o contrato.
---

# Escribir una spec

La spec fija qué se va a comprobar, no cómo programarlo. Una página alcanza.

1. Leer `PROJECT_CONTEXT.md` y `docs/PLAN.md`. Mirar el código que se va a tocar y la spec más parecida de `docs/specs/`.
2. Preguntar solo lo que cambie alcance, datos, reglas o permisos y no se pueda deducir. Todo junto, en una sola vez, con una recomendación. Lo reversible se decide y se anota.
3. Copiar `docs/templates/spec.md` a `docs/specs/S-NNN-slug.md` y completarla. Los criterios de aceptación tienen que poder comprobarse e incluir un error y un acceso denegado si hay datos privados.
4. Dividir en rebanadas verticales, cada una con un resultado visible y del tamaño de un PR. La primera debe poder desplegarse sola. Agregarlas a `docs/PLAN.md` en orden.
5. Si aparece una decisión difícil de revertir con alternativas reales, escribir un ADR con `docs/templates/adr.md`. Si no, no.

Quitar del borrador todo lo que no cambiaría una decisión o una prueba. Si la persona pidió también implementar, seguir con la primera tarea sin esperar.
