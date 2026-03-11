import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus,
  Inject, NotFoundException, Param, ParseIntPipe, Patch, Post, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@modules/seguridad/infrastructure/guards/jwt-auth.guard';
import { CreateDepartamentoDto, UpdateDepartamentoDto } from '../../application/dtos/departamento.dto';
import { CreateDepartamentoUseCase, UpdateDepartamentoUseCase } from '../../application/use-cases/departamentos.use-cases';
import { IDepartamentoRepository, DEPARTAMENTO_REPOSITORY } from '../../domain/ports/departamento.repository.port';
import { ConflictException } from '@nestjs/common';

@ApiTags('Nómina — Departamentos')
@ApiBearerAuth()
@Controller('departamentos')
@UseGuards(JwtAuthGuard)
export class DepartamentosController {
  constructor(
    private readonly createUC: CreateDepartamentoUseCase,
    private readonly updateUC: UpdateDepartamentoUseCase,
    @Inject(DEPARTAMENTO_REPOSITORY)
    private readonly repo: IDepartamentoRepository,
  ) {}

  @Get()
  findAll() {
    return this.repo.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const dep = await this.repo.findById(id);
    if (!dep) throw new NotFoundException(`Departamento con id ${id} no encontrado`);
    return dep;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateDepartamentoDto) {
    return this.createUC.execute(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDepartamentoDto) {
    return this.updateUC.execute(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    const dep = await this.repo.findById(id);
    if (!dep) throw new NotFoundException(`Departamento con id ${id} no encontrado`);

    const tieneEmpleados = await this.repo.hasEmpleados(id);
    if (tieneEmpleados) {
      throw new ConflictException(
        `No se puede eliminar "${dep.nombre}": tiene empleados asignados. Reasigne los empleados primero.`,
      );
    }

    await this.repo.delete(id);
  }
}
