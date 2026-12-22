# Starter Spring Boot + React

Plantilla para crear aplicaciones web completas y publicarlas en un solo contenedor. Trae resuelto lo que siempre lleva tiempo: login con Google, permisos por usuario, pruebas, CI y un flujo de trabajo para agentes de código.

```bash
docker compose up --build
```

Abrir http://localhost:8080 y entrar con cualquier nombre: en local el proveedor de identidad es ficticio y no hacen falta credenciales.

## Qué trae

| | |
|---|---|
| **Backend** | Java 21, Spring Boot 4.1, Spring Security, JPA, Flyway, PostgreSQL 18 |
| **Frontend** | React 19, TypeScript estricto, Vite, Material UI, TanStack Query, React Hook Form, Zod |
| **Seguridad** | Google OIDC con sesión en el backend, CSRF, rutas denegadas por defecto y datos filtrados por dueño |
| **Pruebas** | Unitarias, integración con PostgreSQL real, protocolo OIDC por HTTP, componentes y Playwright contra la imagen final |
| **Entrega** | Una imagen con React dentro de Spring Boot, afinada para 512 MB, y CI en paralelo |
| **Agentes** | `AGENTS.md` cortos y tres skills que funcionan igual en Claude Code y Codex |

## Crear una aplicación

1. «Use this template» en GitHub y clonar el repositorio nuevo.
2. Ponerle nombre:

   ```bash
   npm run init -- --name "Agenda Demo" --slug agenda-demo --package org.demo.agenda
   ```

3. Contarle la idea al agente: «Completá `PROJECT_CONTEXT.md` con esta idea y escribí la primera spec». Pregunta solo lo que falte.
4. «Implementá la primera tarea». Usa la feature `reference` como modelo, prueba lo necesario y abre el PR.
5. Publicar siguiendo [DEPLOYMENT](docs/DEPLOYMENT.md), idealmente después de la primera tarea y no al final.

## Trabajo diario

```bash
npm run dev                       # recarga en caliente en http://localhost:5173
npm run check                     # verifica solo las capas que cambiaste
npm run e2e -- --grep "logout"    # recorre un flujo en un navegador real
```

Hace falta Docker y Node 24; JDK 21 para las pruebas del backend. Más detalle en [DEVELOPMENT](docs/DEVELOPMENT.md).

## Cómo está organizado

| Ruta | Contenido |
|---|---|
| `server/`, `client/`, `e2e/` | Backend, frontend y recorridos en navegador |
| [AGENTS.md](AGENTS.md) | Cómo se trabaja y los límites, para personas y agentes |
| `.agents/skills`, `.claude/skills` | Procedimientos: escribir una spec, implementar una tarea y publicar |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Diseño y decisiones, con sus ADR |
| [docs/specs](docs/specs/S-003-reference-items.md) | Qué hace cada capacidad y con qué prueba se comprueba |
| [docs/PLAN.md](docs/PLAN.md) | Qué sigue |

Licencia [MIT](LICENSE).
