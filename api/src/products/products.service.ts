import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { parseJson } from '../common/parse-json';
import { DatabaseService } from '../database/database.service';
import { imagesOf, UploadsService } from '../uploads/uploads.service';
import { BenefitDto, CreateProductDto, UpdateProductDto } from './dto/product.dto';

interface ProductRow {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  features: string;
  benefits: string;
  image: string;
  gallery: string;
  link: string;
  show_on_home: number;
  home_subtitle: string;
  home_description: string;
  home_features: string;
  published: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  benefits: BenefitDto[];
  image: string;
  gallery: string[];
  link: string;
  showOnHome: boolean;
  homeSubtitle: string;
  homeDescription: string;
  homeFeatures: string[];
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

const toProduct = (r: ProductRow): Product => ({
  id: r.id,
  title: r.title,
  subtitle: r.subtitle,
  description: r.description,
  features: parseJson<string[]>(r.features, []),
  benefits: parseJson<BenefitDto[]>(r.benefits, []),
  image: r.image,
  gallery: parseJson<string[]>(r.gallery, []),
  link: r.link,
  showOnHome: r.show_on_home === 1,
  homeSubtitle: r.home_subtitle,
  homeDescription: r.home_description,
  homeFeatures: parseJson<string[]>(r.home_features, []),
  published: r.published === 1,
  sortOrder: r.sort_order,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

/** Convierte el DTO (camelCase) a columnas; solo incluye los campos presentes. */
const toColumns = (dto: UpdateProductDto): Record<string, string | number> => {
  const cols: Record<string, string | number> = {};
  if (dto.title !== undefined) cols.title = dto.title.trim();
  if (dto.subtitle !== undefined) cols.subtitle = dto.subtitle.trim();
  if (dto.description !== undefined) cols.description = dto.description.trim();
  if (dto.features !== undefined) cols.features = JSON.stringify(dto.features.map((f) => f.trim()));
  if (dto.benefits !== undefined) {
    cols.benefits = JSON.stringify(
      dto.benefits.map((b) => ({ title: b.title.trim(), description: b.description.trim(), icon: b.icon })),
    );
  }
  if (dto.image !== undefined) cols.image = dto.image;
  if (dto.gallery !== undefined) cols.gallery = JSON.stringify(dto.gallery);
  if (dto.link !== undefined) cols.link = dto.link.trim();
  if (dto.showOnHome !== undefined) cols.show_on_home = dto.showOnHome ? 1 : 0;
  if (dto.homeSubtitle !== undefined) cols.home_subtitle = dto.homeSubtitle.trim();
  if (dto.homeDescription !== undefined) cols.home_description = dto.homeDescription.trim();
  if (dto.homeFeatures !== undefined) {
    cols.home_features = JSON.stringify(dto.homeFeatures.map((f) => f.trim()));
  }
  if (dto.published !== undefined) cols.published = dto.published ? 1 : 0;
  return cols;
};

@Injectable()
export class ProductsService {
  constructor(
    private readonly database: DatabaseService,
    private readonly uploads: UploadsService,
  ) {}

  private get db() {
    return this.database.db;
  }

  findPublished(): Product[] {
    const rows = this.db
      .prepare('SELECT * FROM products WHERE published = 1 ORDER BY sort_order, id')
      .all() as ProductRow[];
    return rows.map(toProduct);
  }

  findAll(): Product[] {
    const rows = this.db.prepare('SELECT * FROM products ORDER BY sort_order, id').all() as ProductRow[];
    return rows.map(toProduct);
  }

  findOne(id: number): Product {
    const row = this.db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow | undefined;
    if (!row) throw new NotFoundException('Producto no encontrado.');
    return toProduct(row);
  }

  /** Los nuevos se agregan al final del orden. */
  create(dto: CreateProductDto): Product {
    const cols = toColumns(dto);
    const { next } = this.db
      .prepare('SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM products')
      .get() as { next: number };
    cols.sort_order = next;

    const names = Object.keys(cols);
    const result = this.db
      .prepare(`INSERT INTO products (${names.join(', ')}) VALUES (${names.map((n) => `@${n}`).join(', ')})`)
      .run(cols);
    return this.findOne(Number(result.lastInsertRowid));
  }

  async update(id: number, dto: UpdateProductDto): Promise<Product> {
    const before = this.findOne(id);
    const cols = toColumns(dto);
    const names = Object.keys(cols);
    if (names.length > 0) {
      this.db
        .prepare(
          `UPDATE products SET ${names.map((n) => `${n} = @${n}`).join(', ')}, updated_at = datetime('now') WHERE id = @id`,
        )
        .run({ ...cols, id });
    }
    const after = this.findOne(id);
    await this.uploads.removeOrphans(imagesOf(before), imagesOf(after));
    return after;
  }

  async remove(id: number): Promise<void> {
    const before = this.findOne(id);
    this.db.prepare('DELETE FROM products WHERE id = ?').run(id);
    await this.uploads.removeOrphans(imagesOf(before));
  }

  /** Recibe todos los ids en el orden deseado. */
  reorder(ids: number[]): Product[] {
    const existing = (this.db.prepare('SELECT id FROM products').all() as { id: number }[]).map((r) => r.id);
    const unique = new Set(ids);
    if (unique.size !== ids.length || ids.length !== existing.length || !existing.every((id) => unique.has(id))) {
      throw new BadRequestException('La lista de orden no coincide con los productos existentes.');
    }
    const stmt = this.db.prepare('UPDATE products SET sort_order = ? WHERE id = ?');
    this.db.transaction(() => ids.forEach((id, index) => stmt.run(index, id)))();
    return this.findAll();
  }
}
