# Publicar

La aplicación es una imagen que escucha en `PORT` y necesita un PostgreSQL 18. Sirve cualquier hosting que construya un Dockerfile con BuildKit. La cuenta, el gasto, el dominio y las credenciales los maneja la persona dueña.

## Variables

| Variable | Valor |
|---|---|
| `APP_PUBLIC_URL` | URL pública HTTPS, sin barra final. Ejemplo: `https://mi-app.fly.dev` |
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://<host-interno>:5432/<base>`. Los proveedores suelen dar `postgresql://usuario:clave@…`, que no sirve tal cual |
| `SPRING_DATASOURCE_USERNAME` y `SPRING_DATASOURCE_PASSWORD` | Las de esa base |
| `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` | Del cliente OAuth, con `<APP_PUBLIC_URL>/login/oauth2/code/google` como URI de redirección |

El perfil `google` ya es el predeterminado y `PORT` lo define el hosting. La sonda de salud es `/actuator/health/readiness`.

## Fly.io con base en Neon
Se duerme sin visitas y se despierta sola. [`fly.toml`](../fly.toml) ya trae la configuración.

1. Crear en [Neon](https://neon.com) un proyecto con PostgreSQL 18. Usar la conexión directa, no la que dice `-pooler`.
2. Crear el cliente OAuth de Google con la URI de redirección de la tabla.
3. Instalar [flyctl](https://fly.io/docs/flyctl/install/), y desde la raíz:

   ```bash
   fly auth login
   fly apps create mi-app
   fly secrets set SPRING_DATASOURCE_URL="jdbc:postgresql://HOST/BASE?sslmode=require" SPRING_DATASOURCE_USERNAME="USUARIO" SPRING_DATASOURCE_PASSWORD="CLAVE" GOOGLE_CLIENT_ID="ID" GOOGLE_CLIENT_SECRET="SECRETO"
   ```

4. Publicar, ahora y en cada versión: `fly deploy --ha=false`. Crea una sola máquina, que hace falta porque las sesiones viven en memoria.
5. Comprobar lo mismo que en Render, paso 5.

Fly pide tarjeta y no tiene tope de gasto: conviene activar un aviso de facturación y revisar los [precios vigentes](https://fly.io/docs/pricing/) antes.

## Render
1. Crear el PostgreSQL 18 y copiar su host interno.
2. Crear un Web Service desde el repositorio, tipo Docker, en la misma región.
3. Cargar **todas** las variables antes del primer despliegue. Sin las de base de datos, la aplicación no arranca.
4. Configurar la sonda de salud y desplegar.
5. Comprobar: la portada carga, el login con Google vuelve a la aplicación, se puede crear un dato y sigue ahí al recargar.

El [plan gratuito](https://render.com/docs/free) alcanza para mostrar un proyecto, con límites: se duerme a los 15 minutos sin visitas, despertar tarda alrededor de un minuto o más y la base gratuita vence a los 30 días. Para algo que tenga que durar, la base tiene que ser otra.

## Varias aplicaciones en un VPS
Tiene sentido con tres o más aplicaciones encendidas. Un proxy con HTTPS automático como Caddy, un PostgreSQL compartido con una base y un usuario por aplicación, y un contenedor por aplicación en una red privada.

```yaml
# Fragmento por aplicación. La imagen llega construida: no compilar en el VPS.
services:
  mi-app:
    image: ghcr.io/<usuario>/mi-app:<sha>
    restart: unless-stopped
    env_file: mi-app.env
    mem_limit: 512m
    networks: [web, datos]
```

El proxy tiene que reemplazar las cabeceras `X-Forwarded-*` que lleguen de afuera, como hace Caddy por defecto. La base no publica puertos. Los respaldos van fuera del servidor y se prueba restaurarlos.

## Antes de publicar un cambio
- Probar la imagen con `docker compose up --build`: es la misma que se despliega.
- Una migración tiene que funcionar con los datos que ya existen. Volver a la imagen anterior no deshace el esquema.
- Las sesiones se cierran en cada despliegue.

## Ajustes de memoria
La imagen viene afinada para 512 MB: GC serial, solo el compilador rápido y la mitad de la memoria para el heap. Medido con 512 MB y media CPU: unos 15 segundos hasta quedar lista y 210 MB en uso. Con menos CPU, el arranque se alarga en proporción. Con más recursos, sobrescribir `JAVA_TOOL_OPTIONS`.
