import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { DatabaseService } from '../database/database.service';
import { ARGON2_OPTIONS } from './password';

export interface AdminUser {
  id: number;
  email: string;
}

interface UserRow {
  id: number;
  email: string;
  password_hash: string;
  token_version: number;
}

export interface TokenPayload {
  sub: number;
  tv: number;
}

export const INVALID_CREDENTIALS = 'Correo o contraseña incorrectos.';

@Injectable()
export class AuthService {
  // Hash ficticio para que un correo inexistente tarde lo mismo que uno real
  private readonly dummyHash = argon2.hash('codecima-dummy-password', ARGON2_OPTIONS);

  constructor(
    private readonly database: DatabaseService,
    private readonly jwt: JwtService,
  ) {}

  /** Valida credenciales y devuelve el token. El error es siempre el mismo. */
  async login(email: string, password: string): Promise<{ token: string; user: AdminUser }> {
    const row = this.database.db
      .prepare('SELECT id, email, password_hash, token_version FROM users WHERE email = ?')
      .get(email.trim()) as UserRow | undefined;

    const hash = row?.password_hash ?? (await this.dummyHash);
    const valid = await argon2.verify(hash, password).catch(() => false);
    if (!row || !valid) throw new UnauthorizedException(INVALID_CREDENTIALS);

    const payload: TokenPayload = { sub: row.id, tv: row.token_version };
    const token = await this.jwt.signAsync(payload);
    return { token, user: { id: row.id, email: row.email } };
  }

  /** Verifica el token y que la sesión no haya sido revocada (cierre de sesión o cambio de clave). */
  async verify(token: string): Promise<AdminUser | null> {
    let payload: TokenPayload;
    try {
      payload = await this.jwt.verifyAsync<TokenPayload>(token);
    } catch {
      return null;
    }
    const row = this.database.db
      .prepare('SELECT id, email, token_version FROM users WHERE id = ?')
      .get(payload.sub) as Omit<UserRow, 'password_hash'> | undefined;
    if (!row || row.token_version !== payload.tv) return null;
    return { id: row.id, email: row.email };
  }

  /** Invalida todas las sesiones abiertas del usuario. */
  revokeSessions(userId: number) {
    this.database.db
      .prepare(
        "UPDATE users SET token_version = token_version + 1, updated_at = datetime('now') WHERE id = ?",
      )
      .run(userId);
  }
}
