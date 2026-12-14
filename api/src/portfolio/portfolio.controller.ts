import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Put } from '@nestjs/common';
import { Public } from '../auth/auth.guard';
import { ReorderDto } from '../products/dto/product.dto';
import { CreatePortfolioItemDto, UpdatePortfolioItemDto } from './dto/portfolio.dto';
import { PortfolioService } from './portfolio.service';

/** Lectura pública: solo proyectos publicados. */
@Controller('portfolio')
export class PublicPortfolioController {
  constructor(private readonly portfolio: PortfolioService) {}

  @Public()
  @Get()
  list() {
    return this.portfolio.findPublished();
  }
}

/** Administración (requiere sesión por el guard global). */
@Controller('admin/portfolio')
export class AdminPortfolioController {
  constructor(private readonly portfolio: PortfolioService) {}

  @Get()
  list() {
    return this.portfolio.findAll();
  }

  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number) {
    return this.portfolio.findOne(id);
  }

  @Post()
  create(@Body() dto: CreatePortfolioItemDto) {
    return this.portfolio.create(dto);
  }

  @Put('order')
  reorder(@Body() dto: ReorderDto) {
    return this.portfolio.reorder(dto.ids);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePortfolioItemDto) {
    return this.portfolio.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.portfolio.remove(id);
  }
}
