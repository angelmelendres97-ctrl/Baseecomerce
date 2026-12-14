#!/usr/bin/env bash
# Respaldo de CodeCima: base de datos SQLite (copia consistente, en caliente)
# y carpeta de imágenes subidas. Genera un único .tar.gz por respaldo.
#
#   backup.sh [etiqueta]      etiqueta: diario | predeploy-<sha> | manual
#
# Restaurar: ver deploy/README.md ("Restaurar un respaldo").
set -Eeuo pipefail

ROOT="${CODECIMA_ROOT:-/opt/codecima-web}"
APP="$ROOT/app"
BACKUPS="$ROOT/backups"
KEEP_DAYS="${BACKUP_KEEP_DAYS:-30}"   # se borran los más antiguos que esto…
KEEP_MIN="${BACKUP_KEEP_MIN:-10}"     # …pero siempre se conservan los N más recientes

label="$(printf '%s' "${1:-manual}" | tr -cd 'A-Za-z0-9_-' | cut -c1-40)"
stamp="$(date +%Y%m%d-%H%M%S)"
name="codecima-$stamp-${label:-manual}"
compose=(docker compose -f "$APP/deploy/docker-compose.yml")

log() { printf '[backup] %s\n' "$*"; }

if [ -z "$("${compose[@]}" ps -q api 2>/dev/null)" ]; then
  log "La API no está en ejecución: no hay nada que respaldar."
  exit 0
fi

umask 077
mkdir -p "$BACKUPS"
work="$(mktemp -d "$BACKUPS/.tmp-XXXXXX")"
trap 'rm -rf "$work"' EXIT
mkdir "$work/$name"

# Copia consistente con la API de respaldo en línea de SQLite (segura con WAL
# y con la aplicación escribiendo).
"${compose[@]}" exec -T api node -e '
  const Database = require("better-sqlite3");
  const db = new Database(process.env.DATABASE_PATH, { readonly: true });
  db.backup("/tmp/codecima-backup.sqlite")
    .then(() => { db.close(); process.exit(0); })
    .catch((e) => { console.error(e); process.exit(1); });
'
"${compose[@]}" cp api:/tmp/codecima-backup.sqlite "$work/$name/codecima.sqlite" >/dev/null
"${compose[@]}" exec -T api rm -f /tmp/codecima-backup.sqlite
"${compose[@]}" cp api:/app/uploads "$work/$name/uploads" >/dev/null

[ -s "$work/$name/codecima.sqlite" ] || { log "ERROR: la copia de la base quedó vacía."; exit 1; }

tar -C "$work" -czf "$work/$name.tar.gz" "$name"
gzip -t "$work/$name.tar.gz"
mv "$work/$name.tar.gz" "$BACKUPS/$name.tar.gz"
log "Creado $BACKUPS/$name.tar.gz ($(du -h "$BACKUPS/$name.tar.gz" | cut -f1))"

# Retención: conserva siempre los KEEP_MIN más recientes; del resto, borra los
# que superen KEEP_DAYS días.
ls -1t "$BACKUPS"/codecima-*.tar.gz 2>/dev/null | tail -n +"$((KEEP_MIN + 1))" | while read -r old; do
  if [ -n "$(find "$old" -mtime +"$KEEP_DAYS" -print 2>/dev/null)" ]; then
    rm -f "$old"
    log "Eliminado respaldo antiguo $(basename "$old")"
  fi
done
