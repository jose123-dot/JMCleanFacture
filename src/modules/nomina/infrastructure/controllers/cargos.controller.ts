import {
  Body, ConflictException, Controller, Delete, Get, HttpCode, HttpStatus,
  Inject, NotFoundException, Param, ParseIntPipe, Patch, Post, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@modules/seguridad/infrastructure/guards/jwt-auth.guard';
import { CreateCargoDto, UpdateCargoDto } from '../../application/dtos/cargo.dto';
import { CreateCargoUseCase, UpdateCargoUseCase } from '../../application/use-cases/cargos.use-cases';
import { ICargoRepository, CARGO_REPOSITORY } from '../../domain/ports/cargo.repository.port';

@ApiTags('Nómina — Cargos')
@ApiBearerAuth()
@Controller('cargos')
@UseGuards(JwtAuthGuard)
export class CargosController {
  constructor(
    private readonly createUC: CreateCargoUseCase,
    private readonly updateUC: UpdateCargoUseCase,
    @Inject(CARGO_REPOSITORY)
    private readonly repo: ICargoRepository,
  ) {}

  @Get()
  findAll() {
    return this.repo.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const cargo = await this.repo.findById(id);
    if (!cargo) throw new NotFoundException(`Cargo con id ${id} no encontrado`);
    return cargo;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateCargoDto) {
    return this.createUC.execute(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCargoDto) {
    return this.updateUC.execute(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    const cargo = await this.repo.findById(id);
    if (!cargo) throw new NotFoundException(`Cargo con id ${id} no encontrado`);

    const tieneEmpleados = await this.repo.hasEmpleados(id);
    if (tieneEmpleados) {
      throw new ConflictException(
        `No se puede eliminar "${cargo.nombreCargo}": tiene empleados asignados. Reasigne los empleados primero.`,
      );
    }

    await this.repo.delete(id);
  }
}
