import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ICajaRepository } from '../../../domain/ports/caja.repository.port';
import { Caja } from '../../../domain/entities/caja.entity';
import { CajaOrmEntity } from '../orm-entities/caja.orm-entity';
import { CajaMapper } from '../mappers/caja.mapper';

@Injectable()
export class CajaRepository implements ICajaRepository {
  constructor(
    @InjectRepository(CajaOrmEntity)
    private readonly repo: Repository<CajaOrmEntity>,
  ) {}

  async findAll(): Promise<Caja[]> {
    const orms = await this.repo.find({ order: { fechaApertura: 'DESC' } });
    return orms.map(CajaMapper.toDomain);
  }

  async findById(id: number): Promise<Caja | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? CajaMapper.toDomain(orm) : null;
  }

  async findCajaAbierta(): Promise<Caja | null> {
    const orm = await this.repo.findOneBy({ estado: 'ABIERTA' });
    return orm ? CajaMapper.toDomain(orm) : null;
  }

  async save(caja: Caja): Promise<Caja> {
    const orm = CajaMapper.toOrm(caja);
    const saved = await this.repo.save(orm);
    return CajaMapper.toDomain(saved);
  }
}
