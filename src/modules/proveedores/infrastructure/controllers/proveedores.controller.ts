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
import { CreateProveedorDto } from '../../application/dtos/create-proveedor.dto';
import { UpdateProveedorDto } from '../../application/dtos/update-proveedor.dto';
import { CreateProveedorUseCase } from '../../application/use-cases/create-proveedor.use-case';
import { UpdateProveedorUseCase } from '../../application/use-cases/update-proveedor.use-case';
import { IProveedorRepository, PROVEEDOR_REPOSITORY } from '../../domain/ports/proveedor.repository.port';

@ApiTags('Proveedores')
@ApiBearerAuth()
@Controller('proveedores')
@UseGuards(JwtAuthGuard)
export class ProveedoresController {
  constructor(
    private readonly createProveedor: CreateProveedorUseCase,
    private readonly updateProveedor: UpdateProveedorUseCase,
    @Inject(PROVEEDOR_REPOSITORY)
    private readonly proveedorRepo: IProveedorRepository,
  ) {}

  /**
   * GET /proveedores?search=nombre_o_rnc
   */
  @Get()
  findAll(@Query('search') search?: string) {
    return this.proveedorRepo.findAll(search ? { search } : undefined);
  }

  /**
   * GET /proveedores/:id
   */
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const proveedor = await this.proveedorRepo.findById(id);
    if (!proveedor) throw new NotFoundException(`Proveedor con id ${id} no encontrado`);
    return proveedor;
  }

  /**
   * POST /proveedores
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateProveedorDto) {
    return this.createProveedor.execute(dto);
  }

  /**
   * PATCH /proveedores/:id
   */
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProveedorDto) {
    return this.updateProveedor.execute(id, dto);
  }

  /**
   * DELETE /proveedores/:id
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    const proveedor = await this.proveedorRepo.findById(id);
    if (!proveedor) throw new NotFoundException(`Proveedor con id ${id} no encontrado`);
    await this.proveedorRepo.delete(id);
  }
}
