import { Injectable } from '@nestjs/common';
import { ProductRepository } from '../../infrastructure/persistence/product.repository';
import { QueryProductsDto } from '../dto/query-products.dto';
import { ProductEntity } from '../../infrastructure/persistence/entities/product.entity';

@Injectable()
export class FindAllProductsUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(
    query: QueryProductsDto,
  ): Promise<{ items: ProductEntity[]; total: number }> {
    return this.productRepository.findAll({
      page: query.page ?? 1,
      limit: query.limit ?? 10,
      sort: query.sort,
      searchByName: query.search_by_name,
    });
  }
}
