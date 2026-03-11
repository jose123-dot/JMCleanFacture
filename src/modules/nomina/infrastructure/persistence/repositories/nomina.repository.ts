import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { INominaRepository } from '../../../domain/ports/nomina.repository.port';
import { Nomina } from '../../../domain/entities/nomina.entity';
import { NominaOrmEntity } from '../orm-entities/nomina.orm-entity';
import { NominaMapper } from '../mappers/nomina.mapper';

@Injectable()
export class NominaRepository implements INominaRepository {
  constructor(
    @InjectRepository(NominaOrmEntity)
    private readonly repo: Repository<NominaOrmEntity>,
  ) {}

  async save(nomina: Nomina): Promise<Nomina> {
    const orm = NominaMapper.toOrm(nomina);
    const saved = await this.repo.save(orm);
    const reloaded = await this.repo.findOneBy({ id: saved.id });
    return NominaMapper.toDomain(reloaded!);
  }

  async findById(id: number): Promise<Nomina | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? NominaMapper.toDomain(orm) : null;
  }

  async findAll(): Promise<Nomina[]> {
    const orms = await this.repo.find({ order: { fechaProceso: 'DESC' } });
    return orms.map(NominaMapper.toDomain);
  }

  async existsByPeriodo(periodo: string): Promise<boolean> {
    return (await this.repo.countBy({ periodo })) > 0;
  }
}
