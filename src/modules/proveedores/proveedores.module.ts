import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProveedorOrmEntity } from './infrastructure/persistence/orm-entities/proveedor.orm-entity';
import { ProveedorRepository } from './infrastructure/persistence/repositories/proveedor.repository';
import { PROVEEDOR_REPOSITORY } from './domain/ports/proveedor.repository.port';
import { CreateProveedorUseCase } from './application/use-cases/create-proveedor.use-case';
import { UpdateProveedorUseCase } from './application/use-cases/update-proveedor.use-case';
import { ProveedoresController } from './infrastructure/controllers/proveedores.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ProveedorOrmEntity])],
  providers: [
    { provide: PROVEEDOR_REPOSITORY, useClass: ProveedorRepository },
    CreateProveedorUseCase,
    UpdateProveedorUseCase,
  ],
  controllers: [ProveedoresController],
  exports: [PROVEEDOR_REPOSITORY],
})
export class ProveedoresModule {}
