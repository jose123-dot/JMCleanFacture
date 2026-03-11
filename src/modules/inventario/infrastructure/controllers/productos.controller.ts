import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@modules/seguridad/infrastructure/guards/jwt-auth.guard';
import { CreateProductoDto } from '../../application/dtos/create-producto.dto';
import { UpdateProductoDto } from '../../application/dtos/update-producto.dto';
import { CreateProductoUseCase } from '../../application/use-cases/create-producto.use-case';
import { UpdateProductoUseCase } from '../../application/use-cases/update-producto.use-case';
import { DeleteProductoUseCase } from '../../application/use-cases/delete-producto.use-case';
import { IProductoRepository, PRODUCTO_REPOSITORY } from '../../domain/ports/producto.repository.port';

@ApiTags('Inventario — Productos')
@ApiBearerAuth()
@Controller('productos')
@UseGuards(JwtAuthGuard)
export class ProductosController {
  constructor(
    private readonly createProducto: CreateProductoUseCase,
    private readonly updateProducto: UpdateProductoUseCase,
    private readonly deleteProducto: DeleteProductoUseCase,
    @Inject(PRODUCTO_REPOSITORY)
    private readonly productoRepo: IProductoRepository,
  ) {}

  /**
   * GET /productos?search=x&categoriaId=y
   */
  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('categoriaId') categoriaId?: string,
  ) {
    const catId = categoriaId ? parseInt(categoriaId, 10) : undefined;
    return this.productoRepo.findAll(
      search || catId ? { search, categoriaId: catId } : undefined,
    );
  }

  /**
   * GET /productos/bajo-stock
   * Must be declared BEFORE /:id to avoid route conflict.
   */
  @Get('bajo-stock')
  findBajoStock() {
    return this.productoRepo.findBajoStock();
  }

  /**
   * GET /productos/:id
   */
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const producto = await this.productoRepo.findById(id);
    if (!producto) throw new NotFoundException(`Producto con id ${id} no encontrado`);
    return producto;
  }

  /**
   * POST /productos
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateProductoDto) {
    return this.createProducto.execute(dto);
  }

  /**
   * PATCH /productos/:id
   * Does NOT change stockActual — use /inventario/entrada or /inventario/ajuste.
   */
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProductoDto) {
    return this.updateProducto.execute(id, dto);
  }

  /**
   * DELETE /productos/:id
   * Returns 409 if the product is referenced in invoices or inventory movements.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.deleteProducto.execute(id);
  }
}
