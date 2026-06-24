import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from '../../infrastructure/persistence/product.repository';
import { Messages } from '../../../../shared/constants/messages.constants';
import { ProductEntity } from '../../infrastructure/persistence/entities/product.entity';

@Injectable()
export class FindProductByIdUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(id: number): Promise<ProductEntity> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundException(Messages.Products.NOT_FOUND(id));
    }
    return product;
  }
}
