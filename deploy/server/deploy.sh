#!/usr/bin/env bash
# Despliegue de CodeCima en el servidor. Lo ejecuta GitHub Actions por SSH:
# la llave de despliegue está limitada a este script (command="…" en
# authorized_keys), así que no puede abrir una terminal ni ejecutar otra cosa.
#
# Recibe el código (tar.gz de `git archive`) por la entrada estándar y:
#   1. respalda la base de datos y las imágenes,
#   2. construye las imágenes nuevas (el sitio actual sigue en línea),
#   3. cambia a la versión nueva y comprueba que responde,
#   4. si no responde, vuelve sola a la versión anterior.
set -Eeuo pipefail

ROOT="${CODECIMA_ROOT:-/opt/codecima-web}"
APP="$ROOT/app"
NEW="$ROOT/app.new"
PREV="$ROOT/app.prev"
BIN="$ROOT/bin"

# Ajustes del servidor (puerto público, red del proxy, etc.). No está en el
# repositorio. Todo lo que defina queda disponible para docker compose.
if [ -f "$ROOT/deploy.env" ]; then
  set -a
  # shellcheck disable=SC1091
  . "$ROOT/deploy.env"
  set +a
fi
export WEB_PORT="${WEB_PORT:-8085}"

# La llave solo puede llegar aquí; lo que envíe el cliente se usa únicamente
# como etiqueta de la versión (ya saneada).
version="$(printf '%s' "${SSH_ORIGINAL_COMMAND:-${1:-manual}}" | tr -cd 'A-Fa-f0-9' | cut -c1-40)"
version="${version:-manual}"
short="${version:0:7}"

log() { printf '[deploy %s] %s\n' "$(date +%H:%M:%S)" "$*"; }

exec 9>"$ROOT/.deploy.lock"
flock -n 9 || { log "Ya hay un despliegue en curso."; exit 1; }

healthy() {
  local i
  for i in $(seq 1 30); do
    if curl -fsS -m 5 "http://127.0.0.1:$WEB_PORT/api/health" 2>/dev/null | grep -q '"ok":true' &&
       curl -fsS -m 5 -o /dev/null "http://127.0.0.1:$WEB_PORT/"; then
      return 0
    fi
    sleep 2
  done
  return 1
}

log "Recibiendo código de la versión $short…"
rm -rf "$NEW"
mkdir -p "$NEW"
tar -xzf - -C "$NEW"
for f in deploy/docker-compose.yml deploy/web.Dockerfile api/Dockerfile package.json; do
  [ -f "$NEW/$f" ] || { log "ERROR: el paquete no contiene $f"; rm -rf "$NEW"; exit 1; }
done
[ -f "$APP/deploy/api.env" ] || { log "ERROR: falta $APP/deploy/api.env (secretos de la API)."; exit 1; }
install -m 600 "$APP/deploy/api.env" "$NEW/deploy/api.env"

log "Respaldando base de datos e imágenes…"
"$BIN/backup.sh" "predeploy-$short"

log "Construyendo imágenes (el sitio actual sigue en línea)…"
for img in codecima-web codecima-api; do
  docker image inspect "$img:latest" >/dev/null 2>&1 && docker tag "$img:latest" "$img:previous"
done
(cd "$NEW/deploy" && docker compose build --quiet)

log "Activando la versión nueva…"
rm -rf "$PREV"
mv "$APP" "$PREV"
mv "$NEW" "$APP"
(cd "$APP/deploy" && docker compose up -d --remove-orphans)

if healthy; then
  printf '%s %s\n' "$version" "$(date -Is)" > "$ROOT/DEPLOYED"
  docker image prune -f --filter "label=com.docker.compose.project=codecima" >/dev/null 2>&1 || true
  log "Listo: versión $short en línea."
  exit 0
fi

log "ERROR: la versión nueva no responde. Volviendo a la anterior…"
(cd "$APP/deploy" && docker compose logs --tail 40 api web) || true
for img in codecima-web codecima-api; do
  docker image inspect "$img:previous" >/dev/null 2>&1 && docker tag "$img:previous" "$img:latest"
done
rm -rf "$ROOT/app.failed"
mv "$APP" "$ROOT/app.failed"
mv "$PREV" "$APP"
(cd "$APP/deploy" && docker compose up -d --remove-orphans --force-recreate)
if healthy; then
  log "Se restauró la versión anterior. El código que falló quedó en $ROOT/app.failed"
else
  log "ATENCIÓN: la versión anterior tampoco responde. Revisar el servidor."
fi
exit 1
