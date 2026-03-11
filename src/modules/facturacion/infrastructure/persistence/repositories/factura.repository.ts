import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IFacturaRepository } from '../../../domain/ports/factura.repository.port';
import { Factura } from '../../../domain/entities/factura.entity';
import { FacturaOrmEntity } from '../orm-entities/factura.orm-entity';
import { FacturaMapper } from '../mappers/factura.mapper';

@Injectable()
export class FacturaRepository implements IFacturaRepository {
  constructor(
    @InjectRepository(FacturaOrmEntity)
    private readonly repo: Repository<FacturaOrmEntity>,
  ) {}

  async save(factura: Factura): Promise<Factura> {
    const orm = FacturaMapper.toOrm(factura);
    const saved = await this.repo.save(orm);
    return FacturaMapper.toDomain(saved);
  }

  async findById(id: number): Promise<Factura | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? FacturaMapper.toDomain(orm) : null;
  }

  async findAll(): Promise<Factura[]> {
    const orms = await this.repo.find();
    return orms.map(FacturaMapper.toDomain);
  }

  async findByCliente(clienteId: number): Promise<Factura[]> {
    const orms = await this.repo.findBy({ clienteId });
    return orms.map(FacturaMapper.toDomain);
  }
}
