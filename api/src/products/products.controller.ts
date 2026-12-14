import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Put } from '@nestjs/common';
import { Public } from '../auth/auth.guard';
import { CreateProductDto, ReorderDto, UpdateProductDto } from './dto/product.dto';
import { ProductsService } from './products.service';

/** Lectura pública: solo productos publicados. */
@Controller('products')
export class PublicProductsController {
  constructor(private readonly products: ProductsService) {}

  @Public()
  @Get()
  list() {
    return this.products.findPublished();
  }
}

/** Administración (requiere sesión por el guard global). */
@Controller('admin/products')
export class AdminProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list() {
    return this.products.findAll();
  }

  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number) {
    return this.products.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateProductDto) {
    return this.products.create(dto);
  }

  @Put('order')
  reorder(@Body() dto: ReorderDto) {
    return this.products.reorder(dto.ids);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProductDto) {
    return this.products.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.products.remove(id);
  }
}
