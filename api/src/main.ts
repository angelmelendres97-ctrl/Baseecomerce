import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { CSRF_HEADER } from './common/csrf.middleware';
import { loadConfig } from './config';

async function bootstrap() {
  // Valida el entorno antes de crear nada (en producción falla si falta JWT_SECRET)
  const config = loadConfig();

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: config.production ? ['error', 'warn', 'log'] : undefined,
  });

  // Detrás de nginx: la IP real llega en X-Forwarded-For (necesaria para el límite de intentos)
  if (config.trustProxy) app.set('trust proxy', 1);

  app.setGlobalPrefix('api');
  app.use(
    helmet({
      // La API solo devuelve JSON e imágenes: política mínima
      contentSecurityPolicy: {
        useDefaults: false,
        directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] },
      },
      // HSTS solo tiene sentido cuando el sitio ya se sirve por HTTPS
      strictTransportSecurity: config.cookieSecure,
    }),
  );
  app.use(cookieParser());
  app.useBodyParser('json', { limit: '200kb' });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      stopAtFirstError: true,
    }),
  );

  // Sin orígenes configurados no se habilita CORS (el panel usa el mismo dominio)
  if (config.corsOrigins.length > 0) {
    app.enableCors({
      origin: config.corsOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
      allowedHeaders: ['Content-Type', CSRF_HEADER],
    });
  }

  // Imágenes subidas: nombres aleatorios e inmutables, sin listados ni archivos ocultos
  app.useStaticAssets(config.uploadsDir, {
    prefix: '/api/uploads/',
    index: false,
    dotfiles: 'deny',
    redirect: false,
    immutable: true,
    maxAge: '365d',
  });

  app.enableShutdownHooks();
  await app.listen(config.port, config.host);
  new Logger('Bootstrap').log(`API escuchando en http://${config.host}:${config.port}/api`);
}

bootstrap().catch((err: Error) => {
  console.error(`[api] No se pudo iniciar: ${err.message}`);
  process.exit(1);
});
