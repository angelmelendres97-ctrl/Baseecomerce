import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'Ingresa un correo válido.' })
  @MaxLength(254)
  email: string;

  @IsString()
  @MinLength(1, { message: 'Ingresa tu contraseña.' })
  @MaxLength(200)
  password: string;
}
