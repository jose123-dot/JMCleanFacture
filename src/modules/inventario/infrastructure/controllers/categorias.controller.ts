import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
  ConflictException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@modules/seguridad/infrastructure/guards/jwt-auth.guard';
import { CreateCategoriaDto } from '../../application/dtos/create-categoria.dto';
import { UpdateCategoriaDto } from '../../application/dtos/update-categoria.dto';
import { CreateCategoriaUseCase } from '../../application/use-cases/create-categoria.use-case';
import { UpdateCategoriaUseCase } from '../../application/use-cases/update-categoria.use-case';
import { ICategoriaRepository, CATEGORIA_REPOSITORY } from '../../domain/ports/categoria.repository.port';

@ApiTags('Inventario — Categorías')
@ApiBearerAuth()
@Controller('categorias')
@UseGuards(JwtAuthGuard)
export class CategoriasController {
  constructor(
    private readonly createCategoria: CreateCategoriaUseCase,
    private readonly updateCategoria: UpdateCategoriaUseCase,
    @Inject(CATEGORIA_REPOSITORY)
    private readonly categoriaRepo: ICategoriaRepository,
  ) {}

  @Get()
  findAll() {
    return this.categoriaRepo.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const cat = await this.categoriaRepo.findById(id);
    if (!cat) throw new NotFoundException(`Categoría con id ${id} no encontrada`);
    return cat;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateCategoriaDto) {
    return this.createCategoria.execute(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCategoriaDto) {
    return this.updateCategoria.execute(id, dto);
  }

  /**
   * DELETE /categorias/:id
   * Returns 409 Conflict if the category still has associated products.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    const cat = await this.categoriaRepo.findById(id);
    if (!cat) throw new NotFoundException(`Categoría con id ${id} no encontrada`);

    const tieneProductos = await this.categoriaRepo.hasProductos(id);
    if (tieneProductos) {
      throw new ConflictException(
        `No se puede eliminar la categoría "${cat.nombre}": tiene productos asociados`,
      );
    }

    await this.categoriaRepo.delete(id);
  }
}
