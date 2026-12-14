import { ForbiddenException, Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

export const CSRF_HEADER = 'x-requested-with';
export const CSRF_VALUE = 'codecima-admin';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Defensa adicional contra CSRF (además de la cookie SameSite=Strict):
 * toda petición que modifica datos debe traer una cabecera propia. Un
 * formulario de otro sitio no puede añadirla, y un fetch de otro origen
 * necesitaría que CORS lo autorice.
 */
@Injectable()
export class CsrfHeaderMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: NextFunction) {
    if (!SAFE_METHODS.has(req.method) && req.get(CSRF_HEADER) !== CSRF_VALUE) {
      throw new ForbiddenException('Solicitud no permitida.');
    }
    next();
  }
}
