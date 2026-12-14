import { Module } from '@nestjs/common';
import { UploadsModule } from '../uploads/uploads.module';
import { AdminProductsController, PublicProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({
  imports: [UploadsModule],
  controllers: [PublicProductsController, AdminProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
