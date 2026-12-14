import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';

/**
 * Configuración leída de variables de entorno. Se valida una sola vez al
 * arrancar: si algo crítico falta en producción, la API no inicia.
 */
export interface AppConfig {
  production: boolean;
  host: string;
  port: number;
  jwtSecret: string;
  jwtExpiresInSeconds: number;
  cookieName: string;
  cookieSecure: boolean;
  corsOrigins: string[];
  databasePath: string;
  uploadsDir: string;
  trustProxy: boolean;
  seedDataDir: string;
}

const MIN_SECRET_LENGTH = 32;

const bool = (value: string | undefined, fallback: boolean): boolean => {
  if (value === undefined || value.trim() === '') return fallback;
  return ['1', 'true', 'yes', 'si', 'sí'].includes(value.trim().toLowerCase());
};

/** Variable de entorno; una cadena vacía cuenta como no definida. */
const str = (value: string | undefined): string | undefined =>
  value === undefined || value.trim() === '' ? undefined : value.trim();

let cached: AppConfig | null = null;

export function loadConfig(): AppConfig {
  if (cached) return cached;

  const env = process.env;
  const production = env.NODE_ENV === 'production';

  let jwtSecret = env.JWT_SECRET ?? '';
  if (jwtSecret.length < MIN_SECRET_LENGTH) {
    if (production) {
      throw new Error(
        `JWT_SECRET falta o es demasiado corto (mínimo ${MIN_SECRET_LENGTH} caracteres). ` +
          'Genera uno con: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'base64url\'))"',
      );
    }
    // En desarrollo se genera uno temporal: las sesiones se pierden al reiniciar
    jwtSecret = randomBytes(48).toString('base64url');
    console.warn('[config] JWT_SECRET no definido: se usa uno temporal (solo desarrollo).');
  }

  const hours = Number(str(env.JWT_EXPIRES_HOURS) ?? 8);
  if (!Number.isFinite(hours) || hours <= 0 || hours > 72) {
    throw new Error('JWT_EXPIRES_HOURS debe ser un número entre 1 y 72.');
  }

  const port = Number(str(env.PORT) ?? 3001);
  if (!Number.isInteger(port) || port <= 0) throw new Error('PORT no es válido.');

  cached = {
    production,
    host: str(env.HOST) ?? (production ? '0.0.0.0' : '127.0.0.1'),
    port,
    jwtSecret,
    jwtExpiresInSeconds: Math.round(hours * 3600),
    cookieName: 'cc_admin',
    // Producción usa Secure salvo que se desactive explícitamente (sitio aún en HTTP)
    cookieSecure: bool(env.COOKIE_SECURE, production),
    corsOrigins: (env.CORS_ORIGINS ?? '')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
    databasePath: resolve(str(env.DATABASE_PATH) ?? './data/codecima.sqlite'),
    uploadsDir: resolve(str(env.UPLOADS_DIR) ?? './uploads'),
    trustProxy: bool(env.TRUST_PROXY, false),
    seedDataDir: resolve(str(env.SEED_DATA_DIR) ?? '../src/data'),
  };
  return cached;
}
