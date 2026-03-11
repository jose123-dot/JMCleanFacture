import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { IClienteRepository, FindClientesFilter } from '../../../domain/ports/cliente.repository.port';
import { Cliente } from '../../../domain/entities/cliente.entity';
import { ClienteOrmEntity } from '../orm-entities/cliente.orm-entity';
import { ClienteMapper } from '../mappers/cliente.mapper';

@Injectable()
export class ClienteRepository implements IClienteRepository {
  constructor(
    @InjectRepository(ClienteOrmEntity)
    private readonly repo: Repository<ClienteOrmEntity>,
  ) {}

  async findById(id: number): Promise<Cliente | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? ClienteMapper.toDomain(orm) : null;
  }

  async findAll(filter?: FindClientesFilter): Promise<Cliente[]> {
    if (filter?.search) {
      const term = `%${filter.search}%`;
      const orms = await this.repo.find({
        where: [
          { nombre: ILike(term) },
          { rncCedula: ILike(term) },
        ],
        order: { nombre: 'ASC' },
      });
      return orms.map(ClienteMapper.toDomain);
    }

    const orms = await this.repo.find({ order: { nombre: 'ASC' } });
    return orms.map(ClienteMapper.toDomain);
  }

  async findByRncCedula(rncCedula: string): Promise<Cliente | null> {
    const orm = await this.repo.findOneBy({ rncCedula });
    return orm ? ClienteMapper.toDomain(orm) : null;
  }

  async save(cliente: Cliente): Promise<Cliente> {
    const orm = ClienteMapper.toOrm(cliente);
    const saved = await this.repo.save(orm);
    return ClienteMapper.toDomain(saved);
  }

  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }

  async hasFacturas(id: number): Promise<boolean> {
    // Raw query to avoid importing FacturaOrmEntity and creating a circular dependency
    const result = await this.repo.query(
      'SELECT COUNT(*) as total FROM facturas WHERE cliente_id = ?',
      [id],
    );
    return Number(result[0]?.total ?? 0) > 0;
  }
}
