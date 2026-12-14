import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { parseJson } from '../common/parse-json';
import { DatabaseService } from '../database/database.service';
import { imagesOf, UploadsService } from '../uploads/uploads.service';
import { CreatePortfolioItemDto, UpdatePortfolioItemDto } from './dto/portfolio.dto';

interface PortfolioRow {
  id: number;
  title: string;
  description: string;
  client: string;
  image: string;
  gallery: string;
  category: string;
  link: string;
  published: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface PortfolioItem {
  id: number;
  title: string;
  description: string;
  client: string;
  image: string;
  gallery: string[];
  category: string;
  link: string;
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

const toItem = (r: PortfolioRow): PortfolioItem => ({
  id: r.id,
  title: r.title,
  description: r.description,
  client: r.client,
  image: r.image,
  gallery: parseJson<string[]>(r.gallery, []),
  category: r.category,
  link: r.link,
  published: r.published === 1,
  sortOrder: r.sort_order,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const toColumns = (dto: UpdatePortfolioItemDto): Record<string, string | number> => {
  const cols: Record<string, string | number> = {};
  if (dto.title !== undefined) cols.title = dto.title.trim();
  if (dto.description !== undefined) cols.description = dto.description.trim();
  if (dto.client !== undefined) cols.client = dto.client.trim();
  if (dto.image !== undefined) cols.image = dto.image;
  if (dto.gallery !== undefined) cols.gallery = JSON.stringify(dto.gallery);
  if (dto.category !== undefined) cols.category = dto.category;
  if (dto.link !== undefined) cols.link = dto.link.trim();
  if (dto.published !== undefined) cols.published = dto.published ? 1 : 0;
  return cols;
};

@Injectable()
export class PortfolioService {
  constructor(
    private readonly database: DatabaseService,
    private readonly uploads: UploadsService,
  ) {}

  private get db() {
    return this.database.db;
  }

  findPublished(): PortfolioItem[] {
    const rows = this.db
      .prepare('SELECT * FROM portfolio_items WHERE published = 1 ORDER BY sort_order, id')
      .all() as PortfolioRow[];
    return rows.map(toItem);
  }

  findAll(): PortfolioItem[] {
    const rows = this.db
      .prepare('SELECT * FROM portfolio_items ORDER BY sort_order, id')
      .all() as PortfolioRow[];
    return rows.map(toItem);
  }

  findOne(id: number): PortfolioItem {
    const row = this.db.prepare('SELECT * FROM portfolio_items WHERE id = ?').get(id) as
      | PortfolioRow
      | undefined;
    if (!row) throw new NotFoundException('Proyecto no encontrado.');
    return toItem(row);
  }

  create(dto: CreatePortfolioItemDto): PortfolioItem {
    const cols = toColumns(dto);
    const { next } = this.db
      .prepare('SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM portfolio_items')
      .get() as { next: number };
    cols.sort_order = next;

    const names = Object.keys(cols);
    const result = this.db
      .prepare(
        `INSERT INTO portfolio_items (${names.join(', ')}) VALUES (${names.map((n) => `@${n}`).join(', ')})`,
      )
      .run(cols);
    return this.findOne(Number(result.lastInsertRowid));
  }

  async update(id: number, dto: UpdatePortfolioItemDto): Promise<PortfolioItem> {
    const before = this.findOne(id);
    const cols = toColumns(dto);
    const names = Object.keys(cols);
    if (names.length > 0) {
      this.db
        .prepare(
          `UPDATE portfolio_items SET ${names.map((n) => `${n} = @${n}`).join(', ')}, updated_at = datetime('now') WHERE id = @id`,
        )
        .run({ ...cols, id });
    }
    const after = this.findOne(id);
    await this.uploads.removeOrphans(imagesOf(before), imagesOf(after));
    return after;
  }

  async remove(id: number): Promise<void> {
    const before = this.findOne(id);
    this.db.prepare('DELETE FROM portfolio_items WHERE id = ?').run(id);
    await this.uploads.removeOrphans(imagesOf(before));
  }

  reorder(ids: number[]): PortfolioItem[] {
    const existing = (this.db.prepare('SELECT id FROM portfolio_items').all() as { id: number }[]).map(
      (r) => r.id,
    );
    const unique = new Set(ids);
    if (unique.size !== ids.length || ids.length !== existing.length || !existing.every((id) => unique.has(id))) {
      throw new BadRequestException('La lista de orden no coincide con los proyectos existentes.');
    }
    const stmt = this.db.prepare('UPDATE portfolio_items SET sort_order = ? WHERE id = ?');
    this.db.transaction(() => ids.forEach((id, index) => stmt.run(index, id)))();
    return this.findAll();
  }
}
