import {
  CanActivate,
  ExecutionContext,
  Injectable,
  SetMetadata,
  UnauthorizedException,
  createParamDecorator,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { loadConfig } from '../config';
import { AdminUser, AuthService } from './auth.service';

const IS_PUBLIC = 'isPublic';

/** Marca una ruta como pública. Todo lo demás exige sesión (denegado por defecto). */
export const Public = () => SetMetadata(IS_PUBLIC, true);

type AuthedRequest = Request & { user?: AdminUser };

/** Usuario autenticado de la petición actual. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<AuthedRequest>().user,
);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<AuthedRequest>();
    const token: unknown = req.cookies?.[loadConfig().cookieName];
    if (typeof token !== 'string' || !token) throw new UnauthorizedException('No autenticado.');

    const user = await this.auth.verify(token);
    if (!user) throw new UnauthorizedException('No autenticado.');
    req.user = user;
    return true;
  }
}
