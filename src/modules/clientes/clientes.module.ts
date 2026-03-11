import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClienteOrmEntity } from './infrastructure/persistence/orm-entities/cliente.orm-entity';
import { ClienteRepository } from './infrastructure/persistence/repositories/cliente.repository';
import { CLIENTE_REPOSITORY } from './domain/ports/cliente.repository.port';
import { CreateClienteUseCase } from './application/use-cases/create-cliente.use-case';
import { UpdateClienteUseCase } from './application/use-cases/update-cliente.use-case';
import { DeleteClienteUseCase } from './application/use-cases/delete-cliente.use-case';
import { ClientesController } from './infrastructure/controllers/clientes.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ClienteOrmEntity])],
  providers: [
    { provide: CLIENTE_REPOSITORY, useClass: ClienteRepository },
    CreateClienteUseCase,
    UpdateClienteUseCase,
    DeleteClienteUseCase,
  ],
  controllers: [ClientesController],
  exports: [CLIENTE_REPOSITORY],
})
export class ClientesModule {}
