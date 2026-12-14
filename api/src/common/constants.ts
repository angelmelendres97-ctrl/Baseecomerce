/**
 * Valores permitidos compartidos por los DTO. Deben coincidir con los del
 * frontend (src/data/catalog.ts).
 */

/** Iconos (nombres de lucide-react) disponibles para los beneficios de un producto. */
export const BENEFIT_ICONS = [
  'FileCheck',
  'Shield',
  'Users',
  'Database',
  'Clock',
  'Server',
  'Zap',
  'Cloud',
  'Lock',
  'BarChart3',
  'Bell',
  'Smartphone',
  'Settings',
  'Globe',
  'Rocket',
  'CheckCircle2',
] as const;

/** Categorías del filtro del portafolio. */
export const PORTFOLIO_CATEGORIES = ['web', 'ecommerce', 'sistemas'] as const;

/**
 * Rutas de imagen aceptadas: imágenes estáticas del sitio (/images/...) o
 * archivos subidos por el panel (/api/uploads/<hex>.<ext>). Nada de URLs
 * externas ni esquemas como javascript: o data:.
 */
export const IMAGE_PATH_RE =
  /^(?:\/images\/(?!.*\.\.)[A-Za-z0-9._\-/]+\.(?:webp|png|jpe?g)|\/api\/uploads\/[a-f0-9]{32}\.(?:jpg|png|webp))$/;

export const UPLOAD_URL_PREFIX = '/api/uploads/';

/** Máximo de imágenes adicionales (además de la portada) por registro. */
export const MAX_GALLERY_IMAGES = 11;
