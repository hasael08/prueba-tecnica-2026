import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from '../../infrastructure/persistence/product.repository';
import { CategoryRepository } from '../../infrastructure/persistence/category.repository';
import { CreateProductDto } from '../dto/create-product.dto';
import { Messages } from '../../../../shared/constants/messages.constants';
import { ProductEntity } from '../../infrastructure/persistence/entities/product.entity';

@Injectable()
export class CreateProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(dto: CreateProductDto): Promise<ProductEntity> {
    // Validate category exists
    const category = await this.categoryRepository.findById(dto.category_id);
    if (!category) {
      throw new NotFoundException(
        Messages.Categories.NOT_FOUND(dto.category_id),
      );
    }

    return this.productRepository.create({
      name: dto.name,
      description: dto.description || null,
      unitPrice: dto.unit_price,
      stock: dto.stock,
      categoryId: dto.category_id,
    });
  }
}
