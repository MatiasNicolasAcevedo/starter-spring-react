# ADR 0001 · Base técnica

**Estado:** aceptada.

## Contexto
Las aplicaciones son chicas, las mantiene una sola persona y tienen que mostrar un stack pedido en el mercado. Conviene que desarrollo, pruebas y publicación usen las mismas piezas.

## Decisión
- Monolito modular con Java 21 y Spring Boot 4.1, organizado por feature.
- React con TypeScript estricto, Vite y Material UI. TanStack Query para datos remotos; React Hook Form y Zod para formularios.
- PostgreSQL 18 en todos lados. Las pruebas de integración usan la misma imagen con Testcontainers, sin H2.
- Flyway maneja el esquema y Hibernate solo lo valida. UUID v7 generado por la aplicación: no se puede enumerar y ordena por tiempo.
- Un formateador por lenguaje, Spotless con palantir y Prettier, comprobado en la CI.
- Versiones fijas. Se actualizan en un cambio propio.

## Alternativas
- **Java 25 con caché AOT:** se midió el 2026-12-24 con la imagen final, 512 MB y media CPU. Tarda 10,3 segundos en quedar lista contra 9,5 de Java 21 con CDS, y con las opciones por defecto la caché no carga con ese heap y la aplicación no arranca. Por ahora no aporta. Java 21 sigue siendo LTS; conviene volver a medir cuando se actualice Spring Boot.
- **H2 en pruebas:** más rápido, pero no prueba constraints, índices ni SQL propios de PostgreSQL.
- **Microservicios:** agregan operación sin resolver un problema de este tamaño.

## Consecuencias
Las pruebas de integración necesitan Docker. A cambio, lo que pasa en la CI es lo que corre publicado.
