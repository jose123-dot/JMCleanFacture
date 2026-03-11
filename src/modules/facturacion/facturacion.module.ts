import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FacturaOrmEntity } from './infrastructure/persistence/orm-entities/factura.orm-entity';
import { FacturaDetalleOrmEntity } from './infrastructure/persistence/orm-entities/factura-detalle.orm-entity';
import { FacturaRepository } from './infrastructure/persistence/repositories/factura.repository';
import { FACTURA_REPOSITORY } from './domain/ports/factura.repository.port';
import { CreateInvoiceUseCase } from './application/use-cases/create-invoice.use-case';
import { FacturacionController } from './infrastructure/controllers/facturacion.controller';
import { InventarioModule } from '@modules/inventario/inventario.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([FacturaOrmEntity, FacturaDetalleOrmEntity]),
    InventarioModule,
  ],
  providers: [
    { provide: FACTURA_REPOSITORY, useClass: FacturaRepository },
    CreateInvoiceUseCase,
  ],
  controllers: [FacturacionController],
})
export class FacturacionModule {}
