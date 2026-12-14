import { Body, Controller, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { CookieOptions, Request, Response } from 'express';
import { loadConfig } from '../config';
import { CurrentUser, Public } from './auth.guard';
import { AdminUser, AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

const cookieOptions = (): CookieOptions => {
  const config = loadConfig();
  return {
    httpOnly: true,
    sameSite: 'strict',
    secure: config.cookieSecure,
    path: '/api',
  };
};

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** Máximo 5 intentos por minuto y por IP. */
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { token, user } = await this.auth.login(dto.email, dto.password);
    res.cookie(loadConfig().cookieName, token, {
      ...cookieOptions(),
      maxAge: loadConfig().jwtExpiresInSeconds * 1000,
    });
    return { user };
  }

  /** Cierra la sesión: borra la cookie y revoca cualquier token emitido. */
  @Public()
  @Post('logout')
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token: unknown = req.cookies?.[loadConfig().cookieName];
    if (typeof token === 'string' && token) {
      const user = await this.auth.verify(token);
      if (user) this.auth.revokeSessions(user.id);
    }
    res.clearCookie(loadConfig().cookieName, cookieOptions());
  }

  @Get('me')
  me(@CurrentUser() user: AdminUser) {
    return { user };
  }
}
