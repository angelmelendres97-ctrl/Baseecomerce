# Despliegue: sitio + panel administrativo

Dos contenedores:

- **web**: nginx con el build de Vite (sitio público y panel en `/admin`). Reenvía `/api/` a la API.
- **api**: NestJS + SQLite. No expone puertos; solo nginx habla con ella.

Datos persistentes en volúmenes de Docker: `codecima_api-data` (base SQLite) y `codecima_api-uploads` (imágenes subidas).

## 1. Variables de la API

En el servidor, dentro de `deploy/`, crea `api.env` a partir de `../api/.env.example`:

```bash
cd deploy
cp ../api/.env.example api.env
```

Edita `api.env` y define:

| Variable | Valor |
| --- | --- |
| `JWT_SECRET` | 48+ caracteres aleatorios: `openssl rand -base64 48` (o `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`). Sin él la API no arranca. |
| `COOKIE_SECURE` | `false` **mientras el sitio se sirva por HTTP** (IP:puerto). Pásalo a `true` en cuanto haya HTTPS; con `true` sobre HTTP el login no funciona. |
| `JWT_EXPIRES_HOURS` | duración de la sesión (por defecto 8) |
| `ADMIN_EMAIL` | correo del administrador |
| `ADMIN_PASSWORD` | contraseña de 12+ caracteres (solo para el paso 3) |

`NODE_ENV`, `HOST`, `PORT`, `TRUST_PROXY`, `DATABASE_PATH`, `UPLOADS_DIR` y `SEED_DATA_DIR` los fija `docker-compose.yml` (ignoran lo que diga `api.env`). `CORS_ORIGINS` queda vacío: sitio y API comparten dominio.

`api.env` está en `.gitignore`: nunca lo subas al repositorio.

## 2. Construir y levantar

```bash
cd deploy
WEB_PORT=80 docker compose up -d --build
```

`WEB_PORT` es el puerto público del sitio (por defecto 80). Si el contenedor nginx actual usa ese puerto, detenlo antes (`docker stop <contenedor-actual>`).

## 3. Crear el administrador y cargar el contenido inicial

```bash
docker compose run --rm api node dist/seed.js
```

- Crea el usuario con `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
- Si la base está vacía, carga los productos y proyectos actuales (desde `src/data/*.json`).
- Volver a ejecutarlo **cambia la contraseña** y cierra todas las sesiones; no toca el contenido existente.

Después puedes borrar `ADMIN_PASSWORD` de `api.env`.

## 4. Comprobar

```bash
curl -s http://localhost:${WEB_PORT:-80}/api/health        # {"ok":true}
curl -s http://localhost:${WEB_PORT:-80}/api/portfolio | head -c 200
docker compose logs -f api
```

El panel queda en `http://<servidor>/admin/login`.

## Actualizar (automático)

Todo cambio que llega a `main` se despliega solo con GitHub Actions
(`.github/workflows/deploy.yml`):

1. **Verificar**: compila el sitio y la API. Si falla, no se despliega.
2. **Desplegar**: envía el código por SSH al servidor, que ejecuta `deploy/server/deploy.sh`:
   respalda la base y las imágenes, construye las imágenes nuevas con el sitio aún en línea,
   activa la versión nueva y comprueba que responde. Si no responde, vuelve sola a la anterior.

A `main` no se sube directo: se trabaja en una rama y se abre un pull request.

### Secretos del repositorio (Settings → Secrets and variables → Actions)

| Secreto | Contenido |
| --- | --- |
| `DEPLOY_SSH_KEY` | llave privada exclusiva para desplegar |
| `DEPLOY_HOST` / `DEPLOY_USER` | servidor y usuario SSH |
| `DEPLOY_KNOWN_HOSTS` | huella del servidor (`ssh-keyscan -t ed25519 <servidor>`) |
| `SITE_URL` | dirección pública del sitio, sin barra final |

### Preparar un servidor nuevo

```bash
install -d -m 700 /opt/codecima-web/bin /opt/codecima-web/backups
install -m 700 deploy/server/deploy.sh deploy/server/backup.sh /opt/codecima-web/bin/
echo 'WEB_PORT=8085' > /opt/codecima-web/deploy.env
# La llave pública de despliegue solo puede ejecutar el script:
echo 'restrict,command="/opt/codecima-web/bin/deploy.sh" ssh-ed25519 AAAA… github-actions-codecima' >> ~/.ssh/authorized_keys
# Respaldo diario a las 03:15
echo '15 3 * * * root /opt/codecima-web/bin/backup.sh diario >> /var/log/codecima-backup.log 2>&1' > /etc/cron.d/codecima-backup
```

Los scripts de `/opt/codecima-web/bin` no se actualizan con el despliegue (a propósito:
la llave de GitHub no puede cambiar lo que ejecuta). Si cambian en el repositorio, vuelve a
copiarlos a mano con el `install` de arriba.

### Dominio con HTTPS detrás de un proxy

En producción el dominio lo publica un Caddy compartido del servidor, que reenvía
`www.codecima.com` a `codecima-web-1:80`. Para que lo encuentre, el contenedor web debe
estar en la red de Docker de ese proxy. Se declara en `/opt/codecima-web/deploy.env`:

```bash
WEB_PORT=8085
COMPOSE_FILE=docker-compose.yml:docker-compose.proxy.yml
PROXY_NETWORK=facturacion_red
```

Sin esto, cada despliegue recrea el contenedor fuera de esa red y el dominio responde 502.
Con HTTPS activo, `COOKIE_SECURE=true` en `api.env`.

## Respaldos

`/opt/codecima-web/bin/backup.sh` guarda en `/opt/codecima-web/backups` un `.tar.gz` con la
base SQLite (copia consistente, sin detener la API) y las imágenes subidas. Se ejecuta:

- **antes de cada despliegue** (`…-predeploy-<commit>`),
- **cada día a las 03:15** (`…-diario`),
- a mano cuando quieras: `/opt/codecima-web/bin/backup.sh manual`.

Se conservan 30 días (y siempre los 10 más recientes). Están en el mismo servidor:
conviene copiar la carpeta a otro lugar cada cierto tiempo.

### Restaurar un respaldo

```bash
cd /opt/codecima-web/app/deploy
tar -xzf /opt/codecima-web/backups/codecima-AAAAMMDD-HHMMSS-etiqueta.tar.gz -C /tmp
docker compose stop api
docker compose run --rm --no-deps -u root -v /tmp/codecima-AAAAMMDD-HHMMSS-etiqueta:/restore:ro api sh -c '
  rm -f /app/data/codecima.sqlite-wal /app/data/codecima.sqlite-shm &&
  cp /restore/codecima.sqlite /app/data/codecima.sqlite &&
  rm -rf /app/uploads/* && cp -a /restore/uploads/. /app/uploads/ &&
  chown -R node:node /app/data /app/uploads'
docker compose start api
```

## Notas de seguridad

- Si la API no responde, el sitio público sigue mostrando el contenido estático incluido en el build.
- El login admite 5 intentos por minuto por IP.
- Si más adelante pones otro proxy delante (Cloudflare, Traefik, etc.), revisa `X-Forwarded-For` en `nginx.conf` para que la API siga viendo la IP real.
