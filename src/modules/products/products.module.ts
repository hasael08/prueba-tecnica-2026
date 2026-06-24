import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductEntity } from './infrastructure/persistence/entities/product.entity';
import { CategoryEntity } from './infrastructure/persistence/entities/category.entity';
import { ProductRepository } from './infrastructure/persistence/product.repository';
import { CategoryRepository } from './infrastructure/persistence/category.repository';
import { CreateProductUseCase } from './application/use-cases/create-product.use-case';
import { FindAllProductsUseCase } from './application/use-cases/find-all-products.use-case';
import { FindProductByIdUseCase } from './application/use-cases/find-product-by-id.use-case';
import { UpdateProductUseCase } from './application/use-cases/update-product.use-case';
import { DeleteProductUseCase } from './application/use-cases/delete-product.use-case';
import { GetProductStatsUseCase } from './application/use-cases/get-product-stats.use-case';
import { ProductsController } from './presentation/controllers/products.controller';
import { CategoriesController } from './presentation/controllers/categories.controller';

/**
 * Products module.
 * Manages all operations related to products and categories.
 */
@Module({
  imports: [TypeOrmModule.forFeature([ProductEntity, CategoryEntity])],
  controllers: [ProductsController, CategoriesController],
  providers: [
    ProductRepository,
    CategoryRepository,
    CreateProductUseCase,
    FindAllProductsUseCase,
    FindProductByIdUseCase,
    UpdateProductUseCase,
    DeleteProductUseCase,
    GetProductStatsUseCase,
  ],
  exports: [ProductRepository, CategoryRepository],
})
export class ProductsModule {}
