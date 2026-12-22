---
name: tarea
description: Tomar una tarea del plan y llevarla hasta funcionar, con la mínima verificación útil. Usar para implementar o continuar lo que sigue.
---

# Implementar una tarea

1. Tomar la tarea pedida o la primera pendiente de `docs/PLAN.md`. Comprobar `git status` y crear una rama desde `main` actualizada; si ya hay trabajo empezado, continuarlo.
2. Leer su spec y el `AGENTS.md` de las capas que toca. Copiar los patrones de la feature `reference` antes de inventar otros.
3. Implementar la rebanada completa. Escribir las pruebas según la tabla de `AGENTS.md` y correr solo las afectadas mientras se itera.
4. Verla funcionar de verdad: `npm run dev` o `docker compose up --build`, y recorrer el flujo.
5. Al terminar, una vez: `npm run check` y `npm run e2e -- --grep "<flujo>"` si cambió algo visible o de sesión.
6. Seguir con la skill `publicar`.

Si algo falla dos veces por la misma causa, parar de repetir y buscar la causa: leer el error completo, reducir el caso, revisar la documentación oficial. Si falta una decisión de alcance, dinero o datos reales, preguntar con una recomendación y avanzar con lo que no dependa de ella.
