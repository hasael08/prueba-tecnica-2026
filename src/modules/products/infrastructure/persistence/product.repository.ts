import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductEntity } from './entities/product.entity';

@Injectable()
export class ProductRepository {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly repo: Repository<ProductEntity>,
  ) {}

  async create(data: Partial<ProductEntity>): Promise<ProductEntity> {
    const product = this.repo.create(data);
    return this.repo.save(product);
  }

  async findAll(options: {
    page: number;
    limit: number;
    sort?: string;
    searchByName?: string;
  }): Promise<{ items: ProductEntity[]; total: number }> {
    const qb = this.repo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .where('product.isActive = :isActive', { isActive: true });

    // Search by name (ILIKE for case-insensitive)
    if (options.searchByName) {
      qb.andWhere('product.name ILIKE :name', {
        name: `%${options.searchByName}%`,
      });
    }

    // Sorting: format "field-DIRECTION" e.g. "nombre-ASC", "precio-DESC"
    if (options.sort) {
      const [field, direction] = options.sort.split('-');
      const dir = direction?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

      const fieldMap: Record<string, string> = {
        nombre: 'product.name',
        name: 'product.name',
        precio: 'product.unitPrice',
        price: 'product.unitPrice',
        unit_price: 'product.unitPrice',
        stock: 'product.stock',
        created_at: 'product.createdAt',
        fecha: 'product.createdAt',
      };

      const sortColumn = fieldMap[field.toLowerCase()] || 'product.id';
      qb.orderBy(sortColumn, dir);
    } else {
      qb.orderBy('product.id', 'ASC');
    }

    // Pagination
    const skip = (options.page - 1) * options.limit;
    qb.skip(skip).take(options.limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }

  async findById(id: number): Promise<ProductEntity | null> {
    return this.repo.findOne({
      where: { id, isActive: true },
      relations: { category: true },
    });
  }

  async update(
    id: number,
    data: Partial<ProductEntity>,
  ): Promise<ProductEntity | null> {
    await this.repo.update(id, { ...data, updatedAt: new Date() });
    return this.findById(id);
  }

  async softDelete(id: number): Promise<void> {
    await this.repo.update(id, { isActive: false, updatedAt: new Date() });
  }

  async findAllForExport(): Promise<ProductEntity[]> {
    return this.repo.find({
      relations: { category: true },
      order: { id: 'ASC' },
    });
  }

  async getStats(): Promise<any> {
    const stats = await this.repo
      .createQueryBuilder('product')
      .select([
        'COUNT(*)::int AS "totalProducts"',
        'COUNT(*) FILTER (WHERE product.is_active = true)::int AS "activeProducts"',
        'ROUND(AVG(product.unit_price)::numeric, 2) AS "averagePrice"',
        'MAX(product.unit_price) AS "maxPrice"',
        'MIN(product.unit_price) FILTER (WHERE product.is_active = true) AS "minPrice"',
        'SUM(product.stock)::int AS "totalStock"',
        'COUNT(*) FILTER (WHERE product.stock = 0 AND product.is_active = true)::int AS "outOfStockProducts"',
        'COUNT(*) FILTER (WHERE product.stock <= 5 AND product.stock > 0 AND product.is_active = true)::int AS "lowStockProducts"',
      ])
      .getRawOne();

    const byCategory = await this.repo
      .createQueryBuilder('product')
      .leftJoin('product.category', 'category')
      .select([
        'category.id AS "categoryId"',
        'category.name AS "categoryName"',
        'COUNT(*)::int AS "productCount"',
        'ROUND(AVG(product.unit_price)::numeric, 2) AS "averagePrice"',
        'SUM(product.stock)::int AS "totalStock"',
      ])
      .where('product.isActive = true')
      .groupBy('category.id')
      .addGroupBy('category.name')
      .orderBy('"productCount"', 'DESC')
      .getRawMany();

    return {
      ...stats,
      byCategory,
    };
  }
}
