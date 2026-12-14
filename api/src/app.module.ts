import { Controller, Get, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { AuthGuard, Public } from './auth/auth.guard';
import { CsrfHeaderMiddleware } from './common/csrf.middleware';
import { DatabaseModule } from './database/database.service';
import { PortfolioModule } from './portfolio/portfolio.module';
import { ProductsModule } from './products/products.module';
import { UploadsModule } from './uploads/uploads.module';

@Controller('health')
class HealthController {
  @Public()
  @Get()
  health() {
    return { ok: true };
  }
}

@Module({
  imports: [
    // Límite general por IP; el login tiene uno mucho más estricto
    ThrottlerModule.forRoot({
      throttlers: [{ name: 'default', ttl: 60_000, limit: 120 }],
      errorMessage: 'Demasiadas solicitudes. Espera un minuto e inténtalo de nuevo.',
    }),
    DatabaseModule,
    AuthModule,
    UploadsModule,
    ProductsModule,
    PortfolioModule,
  ],
  controllers: [HealthController],
  // Orden de los guards globales: primero el límite de peticiones, luego la sesión
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CsrfHeaderMiddleware).forRoutes('{*path}');
  }
}
