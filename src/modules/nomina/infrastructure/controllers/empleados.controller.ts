import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus,
  NotFoundException, Param, ParseIntPipe, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@modules/seguridad/infrastructure/guards/jwt-auth.guard';
import { CreateEmpleadoDto, UpdateEmpleadoDto, CambiarEstadoEmpleadoDto } from '../../application/dtos/empleado.dto';
import { CreateEmpleadoUseCase } from '../../application/use-cases/create-empleado.use-case';
import { UpdateEmpleadoUseCase } from '../../application/use-cases/update-empleado.use-case';
import {
  CambiarEstadoEmpleadoUseCase,
  DeleteEmpleadoUseCase,
} from '../../application/use-cases/cambiar-estado-empleado.use-case';
import { IEmpleadoRepository, EMPLEADO_REPOSITORY } from '../../domain/ports/empleado.repository.port';
import { Inject } from '@nestjs/common';

@ApiTags('Nómina — Empleados')
@ApiBearerAuth()
@Controller('empleados')
@UseGuards(JwtAuthGuard)
export class EmpleadosController {
  constructor(
    private readonly createUC: CreateEmpleadoUseCase,
    private readonly updateUC: UpdateEmpleadoUseCase,
    private readonly cambiarEstadoUC: CambiarEstadoEmpleadoUseCase,
    private readonly deleteUC: DeleteEmpleadoUseCase,
    @Inject(EMPLEADO_REPOSITORY)
    private readonly repo: IEmpleadoRepository,
  ) {}

  /**
   * GET /empleados?search=&departamentoId=&cargoId=&estado=
   */
  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('departamentoId') departamentoId?: string,
    @Query('cargoId') cargoId?: string,
    @Query('estado') estado?: string,
  ) {
    return this.repo.findAll({
      search,
      departamentoId: departamentoId ? Number(departamentoId) : undefined,
      cargoId: cargoId ? Number(cargoId) : undefined,
      estado,
    });
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const empleado = await this.repo.findById(id);
    if (!empleado) throw new NotFoundException(`Empleado con id ${id} no encontrado`);
    return empleado;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateEmpleadoDto) {
    return this.createUC.execute(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEmpleadoDto) {
    return this.updateUC.execute(id, dto);
  }

  /**
   * PATCH /empleados/:id/estado
   * Activates or deactivates an employee. Validates via domain rules.
   */
  @Patch(':id/estado')
  cambiarEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CambiarEstadoEmpleadoDto,
  ) {
    return this.cambiarEstadoUC.execute(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.deleteUC.execute(id);
  }
}
