import * as argon2 from 'argon2';

/** Parámetros de argon2id (recomendación OWASP). */
export const ARGON2_OPTIONS: argon2.HashOptions & { raw?: false } = {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};
