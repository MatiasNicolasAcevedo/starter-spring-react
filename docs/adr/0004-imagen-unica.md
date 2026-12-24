# ADR 0004 · Una sola imagen, un solo proceso

**Estado:** aceptada, 2026-12-22. Reemplaza al empaquetado con nginx.

## Contexto
La plantilla tenía dos contenedores, `client` con nginx y `server`, y seis archivos Compose. Publicarla en un plan chico obligaba a unir nginx y Java en una imagen con un script que coordinara ambos procesos. La misma regla de rutas estaba escrita en nginx, en Vite y en Spring, y había que probar las tres.

## Decisión
- El `Dockerfile` de la raíz compila React y lo mete en el jar. Spring Boot sirve los archivos estáticos y la API desde un puerto.
- `SpaRoutes` reserva los prefijos del servidor, que siguen denegados por defecto. Cualquier otra ruta sin extensión devuelve `index.html`.
- Los archivos con hash de `/assets/` se guardan un año en el navegador; `index.html` se entrega entero en cada visita, sin validar por fecha: Maven fija la misma en todos los jar y el navegador se quedaría con la versión anterior.
- El jar se extrae por capas y el build genera un archivo CDS para acelerar el arranque, según la [guía de Spring Boot](https://docs.spring.io/spring-boot/reference/packaging/container-images/dockerfiles.html).
- La misma imagen se usa en `docker compose up`, en los E2E y publicada.

## Alternativas
- **nginx y Java en una imagen:** dos procesos que vigilar para ganar algo que un sitio de poco tráfico no necesita.
- **Frontend en un hosting estático:** obliga a resolver CORS y cookies entre orígenes.
- **Imagen nativa con GraalVM:** arranca más rápido, pero alarga el build y complica la configuración de librerías.

## Consecuencias
Desplegar es construir un Dockerfile y cargar variables. Medido con 512 MB y media CPU: 15 segundos hasta quedar lista y unos 210 MB de memoria. Un cambio de frontend reconstruye el jar, por eso el desarrollo diario usa Vite. TLS y compresión adicional quedan en el proxy del hosting.
