import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '@modules/seguridad/infrastructure/guards/jwt-auth.guard';
import { VentasDiariasUseCase } from '../../application/use-cases/ventas-diarias.use-case';
import { GastosCajaUseCase } from '../../application/use-cases/gastos-caja.use-case';
import { ResumenNominaUseCase } from '../../application/use-cases/resumen-nomina.use-case';

const defaultDates = () => {
  const hasta = new Date();
  const desde = new Date();
  desde.setDate(desde.getDate() - 30);
  return { desde, hasta };
};

@ApiTags('Reportes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reportes')
export class ReportesController {
  constructor(
    private readonly ventasDiariasUseCase: VentasDiariasUseCase,
    private readonly gastosCajaUseCase: GastosCajaUseCase,
    private readonly resumenNominaUseCase: ResumenNominaUseCase,
  ) {}

  @ApiOperation({ summary: 'Ventas agrupadas por día en un rango de fechas' })
  @ApiQuery({ name: 'desde', required: false, example: '2025-01-01' })
  @ApiQuery({ name: 'hasta', required: false, example: '2025-01-31' })
  @Get('ventas-diarias')
  ventasDiarias(
    @Query('desde') desdeStr?: string,
    @Query('hasta') hastaStr?: string,
  ) {
    const { desde: desdeDef, hasta: hastaDef } = defaultDates();
    return this.ventasDiariasUseCase.execute(
      desdeStr ? new Date(desdeStr) : desdeDef,
      hastaStr ? new Date(hastaStr) : hastaDef,
    );
  }

  @ApiOperation({ summary: 'Gastos e ingresos de caja chica en un rango de fechas' })
  @ApiQuery({ name: 'desde', required: false, example: '2025-01-01' })
  @ApiQuery({ name: 'hasta', required: false, example: '2025-01-31' })
  @Get('gastos-caja')
  gastosCaja(
    @Query('desde') desdeStr?: string,
    @Query('hasta') hastaStr?: string,
  ) {
    const { desde: desdeDef, hasta: hastaDef } = defaultDates();
    return this.gastosCajaUseCase.execute(
      desdeStr ? new Date(desdeStr) : desdeDef,
      hastaStr ? new Date(hastaStr) : hastaDef,
    );
  }

  @ApiOperation({ summary: 'Resumen de una nómina procesada por empleado' })
  @Get('resumen-nomina/:nominaId')
  resumenNomina(@Param('nominaId', ParseIntPipe) nominaId: number) {
    return this.resumenNominaUseCase.execute(nominaId);
  }
}
