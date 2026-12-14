import { Injectable, Logger, UnsupportedMediaTypeException } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { unlink, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { UPLOAD_URL_PREFIX } from '../common/constants';
import { loadConfig } from '../config';
import { DatabaseService } from '../database/database.service';

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

type ImageKind = 'jpg' | 'png' | 'webp';

/**
 * Detecta el formato real por sus "bytes mágicos". No se confía en el
 * nombre ni en el tipo MIME enviados por el navegador; SVG y cualquier otro
 * formato quedan fuera.
 */
export function detectImage(buf: Buffer): ImageKind | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (
    buf.length >= 8 &&
    buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return 'png';
  }
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

/** Todas las imágenes de un registro: portada + galería. */
export const imagesOf = (r: { image: string; gallery: string[] }) => [r.image, ...r.gallery];

const UPLOAD_NAME_RE = /^[a-f0-9]{32}\.(?:jpg|png|webp)$/;

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);
  private readonly dir = loadConfig().uploadsDir;

  constructor(private readonly database: DatabaseService) {
    mkdirSync(this.dir, { recursive: true });
  }

  /** Guarda la imagen con un nombre aleatorio generado por el servidor. */
  async save(buffer: Buffer): Promise<string> {
    const kind = detectImage(buffer);
    if (!kind) {
      throw new UnsupportedMediaTypeException('Formato no permitido. Usa una imagen JPG, PNG o WebP.');
    }
    const name = `${randomBytes(16).toString('hex')}.${kind}`;
    // 'wx' falla si el archivo existiera: nunca se sobrescribe nada
    await writeFile(join(this.dir, name), buffer, { flag: 'wx', mode: 0o644 });
    return `${UPLOAD_URL_PREFIX}${name}`;
  }

  /**
   * Borra los archivos que estaban en `before` y ya no están en `after`
   * (o todos, si se eliminó el registro), siempre que nadie más los use.
   */
  async removeOrphans(before: string[], after: string[] = []) {
    const keep = new Set(after);
    for (const url of new Set(before)) {
      if (!keep.has(url)) await this.removeIfOrphan(url);
    }
  }

  /**
   * Borra un archivo subido si ya ningún registro lo usa. Las imágenes
   * estáticas del sitio (/images/...) nunca se tocan.
   */
  async removeIfOrphan(url: string | undefined | null) {
    if (!url?.startsWith(UPLOAD_URL_PREFIX)) return;
    const name = basename(url);
    if (!UPLOAD_NAME_RE.test(name)) return;

    const { n } = this.database.db
      .prepare(
        `SELECT
           (SELECT COUNT(*) FROM products WHERE image = @url) +
           (SELECT COUNT(*) FROM portfolio_items WHERE image = @url) +
           (SELECT COUNT(*) FROM products, json_each(products.gallery) WHERE json_each.value = @url) +
           (SELECT COUNT(*) FROM portfolio_items, json_each(portfolio_items.gallery) WHERE json_each.value = @url)
         AS n`,
      )
      .get({ url }) as { n: number };
    if (n > 0) return;

    await unlink(join(this.dir, name)).catch((err: NodeJS.ErrnoException) => {
      if (err.code !== 'ENOENT') this.logger.warn(`No se pudo borrar ${name}: ${err.message}`);
    });
  }
}
