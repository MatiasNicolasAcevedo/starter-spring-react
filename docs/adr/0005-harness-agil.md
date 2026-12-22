# ADR 0005 · Harness de agentes liviano

**Estado:** aceptada, 2026-12-22. Reemplaza al flujo de planner, implementer, reviewer y merger con tableros.

## Contexto
El proceso anterior estaba pensado para modelos que necesitaban contratos cerrados. Cada tarea pedía tres sesiones, un prompt copiado a mano entre ellas y mantener cinco documentos de estado. Había unas 58.700 palabras de documentación y 4.500 líneas de scripts. La CI no corría ninguna prueba del producto porque se consideraban lentas, aunque backend y frontend completos tardaban menos de dos minutos y medio.

Lo que recomiendan hoy los fabricantes va en otra dirección:
- [Claude Code](https://code.claude.com/docs/en/best-practices) pide instrucciones cortas, solo con lo que el agente no puede deducir, y mover los procedimientos a skills.
- [Codex](https://learn.chatgpt.com/guides/best-practices) pide un `AGENTS.md` chico y práctico, y para [GPT-6 Astra](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra) sugiere quitar instrucciones viejas, lecturas obligatorias y paradas de revisión rutinarias.
- [Anthropic](https://www.anthropic.com/engineering/harness-design-long-running-apps) recuerda que cada pieza del harness supone algo que el modelo no puede hacer solo, y que conviene revisarla cuando el modelo mejora.

## Decisión
- Un `AGENTS.md` por capa, de menos de 100 líneas. Lo leen Codex y Claude Code; `CLAUDE.md` solo lo importa.
- Tres skills, `spec`, `tarea` y `publicar`, en `.agents/skills` para Codex y copiadas en `.claude/skills` para Claude Code. `docs-check` comprueba que sean iguales. No se usan enlaces simbólicos porque en Windows dan problemas.
- Un solo documento de estado, `docs/PLAN.md`.
- La misma sesión planifica, implementa y publica. Se mantiene una revisión con contexto nuevo, en una ronda, cuando el cambio tiene riesgo.
- La CI corre todas las pruebas en paralelo en cada PR y es el control que no se negocia. En local se corre solo lo afectado.

## Alternativas
- **Seguir con roles y lotes:** más trazabilidad, pero el costo caía en la persona, que hacía de mensajera entre sesiones.
- **Un framework de orquestación:** ata el proyecto a una herramienta y agrega mantenimiento.
- **Sin specs ni ADR:** más rápido hoy, pero se pierde el razonamiento, que en un portfolio es parte de lo que se muestra.

## Consecuencias
Se confía más en el modelo y en la CI que en el papeleo. Si un agente repite un error, se agrega una regla corta o, mejor, una prueba. Las reglas que ya no cambian nada se borran.
