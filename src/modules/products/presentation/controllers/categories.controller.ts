import {
  Controller,
  Get,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ConflictException } from '@nestjs/common';
import { CategoryRepository } from '../../infrastructure/persistence/category.repository';
import { CreateCategoryDto } from '../../application/dto/create-category.dto';
import { ApiResponseDto } from '../../../../shared/dto/api-response.dto';
import { Messages } from '../../../../shared/constants/messages.constants';
import { JwtAuthGuard } from '../../../../core/guards/jwt-auth.guard';

/**
 * Categories controller.
 * All endpoints require JWT authentication.
 */
@ApiTags('Categorías')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('categories/v1')
export class CategoriesController {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  /**
   * List all active categories
   */
  @Get()
  @ApiOperation({ summary: 'Listar categorías' })
  @ApiResponse({ status: 200, description: 'Lista de categorías' })
  async findAll(): Promise<ApiResponseDto<any>> {
    const categories = await this.categoryRepository.findAll();
    return ApiResponseDto.success(categories, [
      Messages.Categories.LISTED(categories.length),
    ]);
  }

  /**
   * Create a new category
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear categoría' })
  @ApiResponse({ status: 201, description: 'Categoría creada' })
  @ApiResponse({ status: 409, description: 'Categoría ya existe' })
  async create(
    @Body() dto: CreateCategoryDto,
  ): Promise<ApiResponseDto<any>> {
    // Check if name already exists
    const exists = await this.categoryRepository.nameExists(dto.name);
    if (exists) {
      throw new ConflictException(Messages.Categories.NAME_TAKEN(dto.name));
    }

    const category = await this.categoryRepository.create({
      name: dto.name,
      description: dto.description || null,
    });
    return ApiResponseDto.success(category, [Messages.Categories.CREATED]);
  }
}
