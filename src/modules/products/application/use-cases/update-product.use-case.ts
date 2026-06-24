import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from '../../infrastructure/persistence/product.repository';
import { CategoryRepository } from '../../infrastructure/persistence/category.repository';
import { UpdateProductDto } from '../dto/update-product.dto';
import { Messages } from '../../../../shared/constants/messages.constants';
import { ProductEntity } from '../../infrastructure/persistence/entities/product.entity';

@Injectable()
export class UpdateProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(id: number, dto: UpdateProductDto): Promise<ProductEntity> {
    // Check product exists
    const existing = await this.productRepository.findById(id);
    if (!existing) {
      throw new NotFoundException(Messages.Products.NOT_FOUND(id));
    }

    // If category_id is being updated, validate the new category exists
    if (dto.category_id !== undefined) {
      const category = await this.categoryRepository.findById(dto.category_id);
      if (!category) {
        throw new NotFoundException(
          Messages.Categories.NOT_FOUND(dto.category_id),
        );
      }
    }

    // Build update data
    const updateData: Partial<ProductEntity> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.unit_price !== undefined) updateData.unitPrice = dto.unit_price;
    if (dto.stock !== undefined) updateData.stock = dto.stock;
    if (dto.category_id !== undefined) updateData.categoryId = dto.category_id;

    const updated = await this.productRepository.update(id, updateData);
    if (!updated) {
      throw new NotFoundException(Messages.Products.NOT_FOUND(id));
    }
    return updated;
  }
}
