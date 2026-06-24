import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { CreateProductUseCase } from '../../application/use-cases/create-product.use-case';
import { FindAllProductsUseCase } from '../../application/use-cases/find-all-products.use-case';
import { FindProductByIdUseCase } from '../../application/use-cases/find-product-by-id.use-case';
import { UpdateProductUseCase } from '../../application/use-cases/update-product.use-case';
import { DeleteProductUseCase } from '../../application/use-cases/delete-product.use-case';
import { GetProductStatsUseCase } from '../../application/use-cases/get-product-stats.use-case';
import { CreateProductDto } from '../../application/dto/create-product.dto';
import { UpdateProductDto } from '../../application/dto/update-product.dto';
import { QueryProductsDto } from '../../application/dto/query-products.dto';
import { ApiResponseDto } from '../../../../shared/dto/api-response.dto';
import { Messages } from '../../../../shared/constants/messages.constants';
import { JwtAuthGuard } from '../../../../core/guards/jwt-auth.guard';

/**
 * Products controller.
 * All endpoints require JWT authentication.
 */
@ApiTags('Productos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('products/v1')
export class ProductsController {
  constructor(
    private readonly createProductUseCase: CreateProductUseCase,
    private readonly findAllProductsUseCase: FindAllProductsUseCase,
    private readonly findProductByIdUseCase: FindProductByIdUseCase,
    private readonly updateProductUseCase: UpdateProductUseCase,
    private readonly deleteProductUseCase: DeleteProductUseCase,
    private readonly getProductStatsUseCase: GetProductStatsUseCase,
  ) {}

  /**
   * Create a new product
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar producto' })
  @ApiResponse({ status: 201, description: 'Producto creado exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 404, description: 'Categoría no encontrada' })
  async create(@Body() dto: CreateProductDto): Promise<ApiResponseDto<any>> {
    const product = await this.createProductUseCase.execute(dto);
    return ApiResponseDto.success(product, [Messages.Products.CREATED]);
  }

  /**
   * List products with optional filters
   */
  @Get()
  @ApiOperation({ summary: 'Listar productos' })
  @ApiQuery({ name: 'sort', required: false, example: 'nombre-ASC' })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'search_by_name', required: false, example: 'laptop' })
  @ApiResponse({ status: 200, description: 'Lista de productos' })
  async findAll(
    @Query() query: QueryProductsDto,
  ): Promise<ApiResponseDto<any>> {
    const { items, total } = await this.findAllProductsUseCase.execute(query);
    return ApiResponseDto.paginated(
      items,
      total,
      query.page ?? 1,
      query.limit ?? 10,
      [Messages.Products.LISTED(total)],
    );
  }

  /**
   * Get catalog statistics (extra endpoint)
   */
  @Get('stats')
  @ApiOperation({
    summary: 'Estadísticas del catálogo (endpoint extra)',
    description:
      'Retorna estadísticas agregadas: total de productos, promedio de precios, productos por categoría, stock bajo, etc.',
  })
  @ApiResponse({ status: 200, description: 'Estadísticas del catálogo' })
  async getStats(): Promise<ApiResponseDto<any>> {
    const stats = await this.getProductStatsUseCase.execute();
    return ApiResponseDto.success(stats, [Messages.Products.STATS_RETRIEVED]);
  }

  /**
   * Find product by ID
   */
  @Get(':id')
  @ApiOperation({ summary: 'Buscar producto por ID' })
  @ApiParam({ name: 'id', description: 'ID del producto', example: 1 })
  @ApiResponse({ status: 200, description: 'Producto encontrado' })
  @ApiResponse({ status: 404, description: 'Producto no encontrado' })
  async findById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ApiResponseDto<any>> {
    const product = await this.findProductByIdUseCase.execute(id);
    return ApiResponseDto.success(product, [Messages.Products.FOUND]);
  }

  /**
   * Update an existing product
   */
  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar producto' })
  @ApiParam({ name: 'id', description: 'ID del producto', example: 1 })
  @ApiResponse({ status: 200, description: 'Producto actualizado' })
  @ApiResponse({ status: 404, description: 'Producto no encontrado' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ): Promise<ApiResponseDto<any>> {
    const product = await this.updateProductUseCase.execute(id, dto);
    return ApiResponseDto.success(product, [Messages.Products.UPDATED]);
  }

  /**
   * Delete a product (soft delete)
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Eliminar producto' })
  @ApiParam({ name: 'id', description: 'ID del producto', example: 1 })
  @ApiResponse({ status: 200, description: 'Producto eliminado' })
  @ApiResponse({ status: 404, description: 'Producto no encontrado' })
  async delete(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ApiResponseDto<any>> {
    await this.deleteProductUseCase.execute(id);
    return ApiResponseDto.success(null, [Messages.Products.DELETED]);
  }
}
