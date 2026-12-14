import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { BENEFIT_ICONS, IMAGE_PATH_RE, MAX_GALLERY_IMAGES } from '../../common/constants';

export class BenefitDto {
  @IsString()
  @Length(1, 80)
  title: string;

  @IsString()
  @Length(1, 240)
  description: string;

  @IsIn(BENEFIT_ICONS, { message: 'Icono no válido.' })
  icon: string;
}

export class CreateProductDto {
  /** Texto pequeño sobre el título (p. ej. "Plataforma para"). */
  @IsString()
  @Length(1, 80)
  title: string;

  /** Título principal del producto. */
  @IsString()
  @Length(1, 120)
  subtitle: string;

  @IsString()
  @Length(1, 1000)
  description: string;

  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @Length(1, 120, { each: true })
  features: string[];

  @IsArray()
  @ArrayMaxSize(8)
  @ValidateNested({ each: true })
  @Type(() => BenefitDto)
  benefits: BenefitDto[];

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

  @IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { message: 'El enlace debe ser una URL http(s) válida.' })
  @MaxLength(300)
  link: string;

  @IsBoolean()
  showOnHome: boolean;

  /** Versión corta para la página de inicio; vacío = usar los campos principales. */
  @IsOptional()
  @IsString()
  @MaxLength(120)
  homeSubtitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  homeDescription?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @Length(1, 120, { each: true })
  homeFeatures?: string[];

  @IsBoolean()
  published: boolean;
}

export class UpdateProductDto extends PartialType(CreateProductDto) {}

export class ReorderDto {
  @IsArray()
  @ArrayMaxSize(500)
  @IsInt({ each: true })
  ids: number[];
}
