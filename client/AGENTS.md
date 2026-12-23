# AGENTS · client

React 19, TypeScript estricto, Vite, Material UI, TanStack Query, React Hook Form y Zod. Desde `client/`:

- `npm test -- --run src/ruta/Archivo.test.tsx` corre una prueba. `npm run format` formatea.
- `npm run verify` corre tipos, lint, formato, pruebas con cobertura y build.

## Estructura

`src/app/` router, tema y providers; `src/features/<feature>/` api, hooks, pantallas y pruebas; `src/shared/` lo reutilizado de verdad; `src/services/http.ts` único cliente HTTP. [reference](src/features/reference) es el ejemplo a copiar.

## Reglas que no se ven en el código

- Toda respuesta se valida con Zod en `api.ts`. Sin `any`, casts forzados ni `@ts-ignore`.
- Los datos del servidor viven solo en TanStack Query. Los privados usan keys con el UUID del usuario y fuera del prefijo `['auth']`, que es lo único que sobrevive al logout.
- Las mutaciones invalidan consultas; no escriben la cache con `setQueryData`, porque una respuesta tardía podría mostrar datos de la sesión anterior.
- 401, 403 y validación no se reintentan. Los errores de campo del servidor se muestran junto al campo con `applyServerFieldErrors`.
- Cada pantalla resuelve cargando, vacío, error, validación y sin sesión. Nunca muestra éxito sin confirmación del servidor.
- La UI oculta acciones por comodidad; autoriza el servidor. Las variables `VITE_*` son públicas.
- Textos en español, etiquetas y roles accesibles, uso por teclado y layout sin desborde a 375 px.
- Dependencias nuevas con `npm install --save-exact`.
- Pruebas de componentes con MSW y providers reales (`renderWithProviders`). En los E2E no se simula la API propia.
