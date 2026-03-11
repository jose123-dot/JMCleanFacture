import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// ORM entities
import { CajaOrmEntity } from './infrastructure/persistence/orm-entities/caja.orm-entity';
import { MovimientoCajaOrmEntity } from './infrastructure/persistence/orm-entities/movimiento-caja.orm-entity';

// Repositories
import { CajaRepository } from './infrastructure/persistence/repositories/caja.repository';
import { MovimientoCajaRepository } from './infrastructure/persistence/repositories/movimiento-caja.repository';

// Ports
import { CAJA_REPOSITORY } from './domain/ports/caja.repository.port';
import { MOVIMIENTO_CAJA_REPOSITORY } from './domain/ports/movimiento-caja.repository.port';

// Use cases
import { AbrirCajaUseCase } from './application/use-cases/abrir-caja.use-case';
import { CerrarCajaUseCase } from './application/use-cases/cerrar-caja.use-case';
import { RegistrarMovimientoUseCase } from './application/use-cases/registrar-movimiento.use-case';

// Controller
import { CajaController } from './infrastructure/controllers/caja.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CajaOrmEntity, MovimientoCajaOrmEntity])],
  providers: [
    { provide: CAJA_REPOSITORY, useClass: CajaRepository },
    { provide: MOVIMIENTO_CAJA_REPOSITORY, useClass: MovimientoCajaRepository },
    AbrirCajaUseCase,
    CerrarCajaUseCase,
    RegistrarMovimientoUseCase,
  ],
  controllers: [CajaController],
  exports: [CAJA_REPOSITORY, MOVIMIENTO_CAJA_REPOSITORY],
})
export class CajaModule {}
