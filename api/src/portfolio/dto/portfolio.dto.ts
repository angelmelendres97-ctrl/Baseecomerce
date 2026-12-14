import { PartialType } from '@nestjs/mapped-types';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { IMAGE_PATH_RE, MAX_GALLERY_IMAGES, PORTFOLIO_CATEGORIES } from '../../common/constants';

export class CreatePortfolioItemDto {
  @IsString()
  @Length(1, 120)
  title: string;

  @IsString()
  @Length(1, 1000)
  description: string;

  @IsString()
  @Length(1, 120)
  client: string;

  @IsString()
  @Matches(IMAGE_PATH_RE, { message: 'La imagen debe subirse desde el panel.' })
  image: string;

  /** Imágenes adicionales, en el orden en que se muestran después de la portada. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_GALLERY_IMAGES, { message: 'Máximo ${MAX_GALLERY_IMAGES} imágenes adicionales.' })
  @IsString({ each: true })
  @Matches(IMAGE_PATH_RE, { each: true, message: 'Las imágenes deben subirse desde el panel.' })
  gallery?: string[];

  @IsIn(PORTFOLIO_CATEGORIES, { message: 'Categoría no válida.' })
  category: string;

  @IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { message: 'El enlace debe ser una URL http(s) válida.' })
  @MaxLength(300)
  link: string;

  @IsBoolean()
  published: boolean;
}

export class UpdatePortfolioItemDto extends PartialType(CreatePortfolioItemDto) {}
