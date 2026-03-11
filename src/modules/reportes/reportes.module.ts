import { Module } from '@nestjs/common';
import { VentasDiariasUseCase } from './application/use-cases/ventas-diarias.use-case';
import { GastosCajaUseCase } from './application/use-cases/gastos-caja.use-case';
import { ResumenNominaUseCase } from './application/use-cases/resumen-nomina.use-case';
import { ReportesController } from './infrastructure/controllers/reportes.controller';

@Module({
  providers: [VentasDiariasUseCase, GastosCajaUseCase, ResumenNominaUseCase],
  controllers: [ReportesController],
})
export class ReportesModule {}
