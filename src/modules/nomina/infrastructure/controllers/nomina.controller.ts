import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ProcessNominaUseCase } from '../../application/use-cases/process-nomina.use-case';
import { GetReporteNominaUseCase } from '../../application/use-cases/get-reporte-nomina.use-case';
import { ProcessNominaDto } from '../../application/dtos/process-nomina.dto';
import { JwtAuthGuard } from '@modules/seguridad/infrastructure/guards/jwt-auth.guard';
import { INominaRepository, NOMINA_REPOSITORY } from '../../domain/ports/nomina.repository.port';

@ApiTags('Nómina — Procesamiento')
@ApiBearerAuth()
@Controller('nominas')
@UseGuards(JwtAuthGuard)
export class NominaController {
  constructor(
    private readonly processNomina: ProcessNominaUseCase,
    private readonly getReporte: GetReporteNominaUseCase,
    @Inject(NOMINA_REPOSITORY)
    private readonly nominaRepo: INominaRepository,
  ) {}

  /**
   * POST /nominas/procesar
   * Procesa la nómina quincenal: calcula AFP, SFS e ISR para todos los empleados activos.
   */
  @Post('procesar')
  @HttpCode(HttpStatus.CREATED)
  procesar(
    @Body() dto: ProcessNominaDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.processNomina.execute(dto, req.user.id);
  }

  /**
   * GET /nominas
   * Lista todas las nóminas procesadas.
   */
  @Get()
  findAll() {
    return this.nominaRepo.findAll();
  }

  /**
   * GET /nominas/:id
   * Retorna el detalle de una nómina específica.
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.nominaRepo.findById(id);
  }

  /**
   * GET /nominas/:id/reporte
   * Retorna el reporte completo agrupado por empleado.
   */
  @Get(':id/reporte')
  reporte(@Param('id', ParseIntPipe) id: number) {
    return this.getReporte.execute(id);
  }
}
