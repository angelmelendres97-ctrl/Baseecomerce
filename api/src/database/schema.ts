import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

/**
 * Migraciones en orden. La versión aplicada se guarda en PRAGMA user_version,
 * así que cada bloque se ejecuta una sola vez. Para cambios futuros, agrega
 * un bloque nuevo al final (nunca edites uno ya aplicado).
 */
const MIGRATIONS: string[] = [
  `
  CREATE TABLE users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    token_version INTEGER NOT NULL DEFAULT 0,
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE products (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    title            TEXT NOT NULL,
    subtitle         TEXT NOT NULL,
    description      TEXT NOT NULL,
    features         TEXT NOT NULL DEFAULT '[]',
    benefits         TEXT NOT NULL DEFAULT '[]',
    image            TEXT NOT NULL,
    link             TEXT NOT NULL,
    show_on_home     INTEGER NOT NULL DEFAULT 1,
    home_subtitle    TEXT NOT NULL DEFAULT '',
    home_description TEXT NOT NULL DEFAULT '',
    home_features    TEXT NOT NULL DEFAULT '[]',
    published        INTEGER NOT NULL DEFAULT 1,
    sort_order       INTEGER NOT NULL DEFAULT 0,
    created_at       TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at       TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE portfolio_items (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT NOT NULL,
    description TEXT NOT NULL,
    client      TEXT NOT NULL,
    image       TEXT NOT NULL,
    category    TEXT NOT NULL,
    link        TEXT NOT NULL,
    published   INTEGER NOT NULL DEFAULT 1,
    sort_order  INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX idx_products_order ON products (published, sort_order);
  CREATE INDEX idx_portfolio_order ON portfolio_items (published, sort_order);
  `,
  // 2: imágenes adicionales (galería). `image` sigue siendo la portada.
  `
  ALTER TABLE products ADD COLUMN gallery TEXT NOT NULL DEFAULT '[]';
  ALTER TABLE portfolio_items ADD COLUMN gallery TEXT NOT NULL DEFAULT '[]';
  `,
];

/** Abre (o crea) la base SQLite y aplica las migraciones pendientes. */
export function openDatabase(path: string): Database.Database {
  mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');

  const current = db.pragma('user_version', { simple: true }) as number;
  for (let v = current; v < MIGRATIONS.length; v++) {
    db.transaction(() => {
      db.exec(MIGRATIONS[v]);
      db.pragma(`user_version = ${v + 1}`);
    })();
  }
  return db;
}
