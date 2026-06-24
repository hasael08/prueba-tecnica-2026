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
  Res,
} from '@nestjs/common';
import * as express from 'express';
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
import { ExportProductsUseCase } from '../../application/use-cases/export-products.use-case';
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
    private readonly exportProductsUseCase: ExportProductsUseCase,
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
   * Export product catalog to Excel (extra endpoint)
   */
  @Get('export')
  @ApiOperation({
    summary: 'Exportar catálogo a Excel (endpoint extra)',
    description:
      'Genera y descarga un archivo Excel (.xlsx) con todos los productos del catálogo con formato profesional.',
  })
  @ApiResponse({ status: 200, description: 'Archivo Excel generado exitosamente' })
  async export(@Res() res: express.Response): Promise<void> {
    const buffer = await this.exportProductsUseCase.execute();
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="productos_catalogo.xlsx"',
    );
    res.send(buffer);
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
