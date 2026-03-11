import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { IConceptoSalarialRepository } from '../../../domain/ports/concepto-salarial.repository.port';
import { ConceptoSalarial } from '../../../domain/entities/concepto-salarial.entity';
import { ConceptoSalarialOrmEntity } from '../orm-entities/concepto-salarial.orm-entity';
import { ConceptoSalarialMapper } from '../mappers/concepto-salarial.mapper';

@Injectable()
export class ConceptoSalarialRepository implements IConceptoSalarialRepository {
  constructor(
    @InjectRepository(ConceptoSalarialOrmEntity)
    private readonly repo: Repository<ConceptoSalarialOrmEntity>,
  ) {}

  async findById(id: number): Promise<ConceptoSalarial | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? ConceptoSalarialMapper.toDomain(orm) : null;
  }

  async findAll(): Promise<ConceptoSalarial[]> {
    const orms = await this.repo.find({ order: { nombre: 'ASC' } });
    return orms.map(ConceptoSalarialMapper.toDomain);
  }

  async findByIds(ids: number[]): Promise<ConceptoSalarial[]> {
    if (!ids.length) return [];
    const orms = await this.repo.findBy({ id: In(ids) });
    return orms.map(ConceptoSalarialMapper.toDomain);
  }

  async save(concepto: ConceptoSalarial): Promise<ConceptoSalarial> {
    const saved = await this.repo.save(ConceptoSalarialMapper.toOrm(concepto));
    return ConceptoSalarialMapper.toDomain(saved);
  }

  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }

  async existsByNombre(nombre: string, excludeId?: number): Promise<boolean> {
    const qb = this.repo.createQueryBuilder('cs')
      .where('LOWER(cs.nombre) = LOWER(:nombre)', { nombre });
    if (excludeId) qb.andWhere('cs.id != :excludeId', { excludeId });
    return (await qb.getCount()) > 0;
  }
}
