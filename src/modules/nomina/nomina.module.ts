import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// ORM entities
import { EmpleadoOrmEntity } from './infrastructure/persistence/orm-entities/empleado.orm-entity';
import { DepartamentoOrmEntity } from './infrastructure/persistence/orm-entities/departamento.orm-entity';
import { CargoOrmEntity } from './infrastructure/persistence/orm-entities/cargo.orm-entity';
import { ConceptoSalarialOrmEntity } from './infrastructure/persistence/orm-entities/concepto-salarial.orm-entity';
import { NominaOrmEntity } from './infrastructure/persistence/orm-entities/nomina.orm-entity';
import { NominaDetalleOrmEntity } from './infrastructure/persistence/orm-entities/nomina-detalle.orm-entity';

// Repositories
import { EmpleadoRepository } from './infrastructure/persistence/repositories/empleado.repository';
import { DepartamentoRepository } from './infrastructure/persistence/repositories/departamento.repository';
import { CargoRepository } from './infrastructure/persistence/repositories/cargo.repository';
import { ConceptoSalarialRepository } from './infrastructure/persistence/repositories/concepto-salarial.repository';
import { NominaRepository } from './infrastructure/persistence/repositories/nomina.repository';

// Port tokens
import { EMPLEADO_REPOSITORY } from './domain/ports/empleado.repository.port';
import { DEPARTAMENTO_REPOSITORY } from './domain/ports/departamento.repository.port';
import { CARGO_REPOSITORY } from './domain/ports/cargo.repository.port';
import { CONCEPTO_SALARIAL_REPOSITORY } from './domain/ports/concepto-salarial.repository.port';
import { NOMINA_REPOSITORY } from './domain/ports/nomina.repository.port';

// Use cases
import { CreateDepartamentoUseCase, UpdateDepartamentoUseCase } from './application/use-cases/departamentos.use-cases';
import { CreateCargoUseCase, UpdateCargoUseCase } from './application/use-cases/cargos.use-cases';
import {
  CreateConceptoSalarialUseCase,
  UpdateConceptoSalarialUseCase,
} from './application/use-cases/conceptos-salariales.use-cases';
import { CreateEmpleadoUseCase } from './application/use-cases/create-empleado.use-case';
import { UpdateEmpleadoUseCase } from './application/use-cases/update-empleado.use-case';
import {
  CambiarEstadoEmpleadoUseCase,
  DeleteEmpleadoUseCase,
} from './application/use-cases/cambiar-estado-empleado.use-case';
import { ProcessNominaUseCase } from './application/use-cases/process-nomina.use-case';
import { GetReporteNominaUseCase } from './application/use-cases/get-reporte-nomina.use-case';

// Controllers
import { DepartamentosController } from './infrastructure/controllers/departamentos.controller';
import { CargosController } from './infrastructure/controllers/cargos.controller';
import { ConceptosSalarialesController } from './infrastructure/controllers/conceptos-salariales.controller';
import { EmpleadosController } from './infrastructure/controllers/empleados.controller';
import { NominaController } from './infrastructure/controllers/nomina.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      EmpleadoOrmEntity,
      DepartamentoOrmEntity,
      CargoOrmEntity,
      ConceptoSalarialOrmEntity,
      NominaOrmEntity,
      NominaDetalleOrmEntity,
    ]),
  ],
  providers: [
    // Repository bindings
    { provide: EMPLEADO_REPOSITORY,          useClass: EmpleadoRepository },
    { provide: DEPARTAMENTO_REPOSITORY,      useClass: DepartamentoRepository },
    { provide: CARGO_REPOSITORY,             useClass: CargoRepository },
    { provide: CONCEPTO_SALARIAL_REPOSITORY, useClass: ConceptoSalarialRepository },
    { provide: NOMINA_REPOSITORY,            useClass: NominaRepository },

    // Use cases
    CreateDepartamentoUseCase,
    UpdateDepartamentoUseCase,
    CreateCargoUseCase,
    UpdateCargoUseCase,
    CreateConceptoSalarialUseCase,
    UpdateConceptoSalarialUseCase,
    CreateEmpleadoUseCase,
    UpdateEmpleadoUseCase,
    CambiarEstadoEmpleadoUseCase,
    DeleteEmpleadoUseCase,
    ProcessNominaUseCase,
    GetReporteNominaUseCase,
  ],
  controllers: [
    DepartamentosController,
    CargosController,
    ConceptosSalarialesController,
    EmpleadosController,
    NominaController,
  ],
})
export class NominaModule {}
