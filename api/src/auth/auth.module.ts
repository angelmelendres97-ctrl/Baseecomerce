import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { loadConfig } from '../config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => {
        const config = loadConfig();
        return {
          secret: config.jwtSecret,
          signOptions: {
            algorithm: 'HS256',
            expiresIn: config.jwtExpiresInSeconds,
            issuer: 'codecima-api',
            audience: 'codecima-admin',
          },
          verifyOptions: {
            algorithms: ['HS256'],
            issuer: 'codecima-api',
            audience: 'codecima-admin',
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
