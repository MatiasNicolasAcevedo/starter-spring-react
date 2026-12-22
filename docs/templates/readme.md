# {{name}}

Qué problema resuelve y para quién, en dos frases.

```bash
docker compose up --build
```

Abrir http://localhost:8080 y entrar con cualquier nombre: en local el proveedor de identidad es ficticio y no hacen falta credenciales.

## Tecnología

Java 21, Spring Boot 4.1 y PostgreSQL 18 en el backend. React 19, TypeScript, Vite y Material UI en el frontend. Login con Google, sesión en el backend y datos filtrados por dueño. Todo se publica en un solo contenedor.

## Desarrollo

```bash
npm run dev      # recarga en caliente en http://localhost:5173
npm run check    # verifica las capas que cambiaste
npm run e2e      # recorridos en un navegador real contra la imagen final
```

[Contexto](PROJECT_CONTEXT.md) · [Arquitectura y decisiones](docs/ARCHITECTURE.md) · [Desarrollo](docs/DEVELOPMENT.md) · [Publicar](docs/DEPLOYMENT.md) · [Plan](docs/PLAN.md)

Licencia [MIT](LICENSE).
