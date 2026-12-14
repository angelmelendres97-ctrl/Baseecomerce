/**
 * Prepara la base de datos:
 *   1. Aplica las migraciones.
 *   2. Crea (o actualiza la contraseña de) el administrador a partir de
 *      ADMIN_EMAIL y ADMIN_PASSWORD. Volver a ejecutarlo sirve para cambiar
 *      la contraseña: además cierra todas las sesiones abiertas.
 *   3. Si las tablas de contenido están vacías, carga el contenido actual del
 *      sitio desde src/data/*.json (los mismos archivos que usa el frontend
 *      como respaldo).
 *
 * Uso: npm run seed   (o en Docker: node dist/seed.js)
 */
import * as argon2 from 'argon2';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ARGON2_OPTIONS } from './auth/password';
import { loadConfig } from './config';
import { openDatabase } from './database/schema';

const MIN_PASSWORD_LENGTH = 12;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function fail(message: string): never {
  console.error(`\n[seed] ERROR: ${message}\n`);
  process.exit(1);
}

function readSeed<T>(file: string): T[] {
  const path = join(loadConfig().seedDataDir, file);
  if (!existsSync(path)) fail(`No se encontró ${path}. Define SEED_DATA_DIR con la carpeta de los JSON.`);
  const data = JSON.parse(readFileSync(path, 'utf8'));
  if (!Array.isArray(data)) fail(`${path} debe contener un arreglo.`);
  return data as T[];
}

interface SeedProduct {
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  benefits: { title: string; description: string; icon: string }[];
  image: string;
  gallery?: string[];
  link: string;
  showOnHome?: boolean;
  homeSubtitle?: string;
  homeDescription?: string;
  homeFeatures?: string[];
}

interface SeedProject {
  title: string;
  description: string;
  client: string;
  image: string;
  gallery?: string[];
  category: string;
  link: string;
}

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';

  // Se valida todo antes de tocar la base
  if (!email || !password) {
    fail('Define ADMIN_EMAIL y ADMIN_PASSWORD (en api/.env o como variables de entorno).');
  }
  if (!EMAIL_RE.test(email)) fail('ADMIN_EMAIL no es un correo válido.');
  if (password.length < MIN_PASSWORD_LENGTH) {
    fail(`ADMIN_PASSWORD debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`);
  }

  const config = loadConfig();
  const db = openDatabase(config.databasePath);
  console.log(`[seed] Base de datos: ${config.databasePath}`);

  // Administrador
  const hash = await argon2.hash(password, ARGON2_OPTIONS);
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: number } | undefined;
  if (existing) {
    db.prepare(
      "UPDATE users SET password_hash = ?, token_version = token_version + 1, updated_at = datetime('now') WHERE id = ?",
    ).run(hash, existing.id);
    console.log(`[seed] Contraseña actualizada para ${email} (sesiones anteriores cerradas).`);
  } else {
    db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)').run(email, hash);
    console.log(`[seed] Administrador creado: ${email}`);
  }

  // Contenido inicial (solo si está vacío, para no pisar cambios hechos desde el panel)
  const count = (table: string) =>
    (db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n;

  if (count('products') === 0) {
    const products = readSeed<SeedProduct>('products.json');
    const insert = db.prepare(`
      INSERT INTO products (title, subtitle, description, features, benefits, image, gallery, link,
        show_on_home, home_subtitle, home_description, home_features, published, sort_order)
      VALUES (@title, @subtitle, @description, @features, @benefits, @image, @gallery, @link,
        @show_on_home, @home_subtitle, @home_description, @home_features, 1, @sort_order)`);
    db.transaction(() =>
      products.forEach((p, i) =>
        insert.run({
          title: p.title,
          subtitle: p.subtitle,
          description: p.description,
          features: JSON.stringify(p.features ?? []),
          benefits: JSON.stringify(p.benefits ?? []),
          image: p.image,
          gallery: JSON.stringify(p.gallery ?? []),
          link: p.link,
          show_on_home: p.showOnHome === false ? 0 : 1,
          home_subtitle: p.homeSubtitle ?? '',
          home_description: p.homeDescription ?? '',
          home_features: JSON.stringify(p.homeFeatures ?? []),
          sort_order: i,
        }),
      ),
    )();
    console.log(`[seed] ${products.length} productos cargados.`);
  } else {
    console.log('[seed] Productos: ya hay datos, no se modifican.');
  }

  if (count('portfolio_items') === 0) {
    const projects = readSeed<SeedProject>('portfolio.json');
    const insert = db.prepare(`
      INSERT INTO portfolio_items (title, description, client, image, gallery, category, link, published, sort_order)
      VALUES (@title, @description, @client, @image, @gallery, @category, @link, 1, @sort_order)`);
    db.transaction(() =>
      projects.forEach((p, i) =>
        insert.run({
          title: p.title,
          description: p.description,
          client: p.client,
          image: p.image,
          gallery: JSON.stringify(p.gallery ?? []),
          category: p.category,
          link: p.link,
          sort_order: i,
        }),
      ),
    )();
    console.log(`[seed] ${projects.length} proyectos de portafolio cargados.`);
  } else {
    console.log('[seed] Portafolio: ya hay datos, no se modifica.');
  }

  db.close();
  console.log('[seed] Listo.');
}

main().catch((err: Error) => fail(err.message));
