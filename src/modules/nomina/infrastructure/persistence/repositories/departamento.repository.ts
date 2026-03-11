import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IDepartamentoRepository } from '../../../domain/ports/departamento.repository.port';
import { Departamento } from '../../../domain/entities/departamento.entity';
import { DepartamentoOrmEntity } from '../orm-entities/departamento.orm-entity';
import { DepartamentoMapper } from '../mappers/departamento.mapper';

@Injectable()
export class DepartamentoRepository implements IDepartamentoRepository {
  constructor(
    @InjectRepository(DepartamentoOrmEntity)
    private readonly repo: Repository<DepartamentoOrmEntity>,
  ) {}

  async findById(id: number): Promise<Departamento | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? DepartamentoMapper.toDomain(orm) : null;
  }

  async findAll(): Promise<Departamento[]> {
    const orms = await this.repo.find({ order: { nombre: 'ASC' } });
    return orms.map(DepartamentoMapper.toDomain);
  }

  async save(departamento: Departamento): Promise<Departamento> {
    const saved = await this.repo.save(DepartamentoMapper.toOrm(departamento));
    return DepartamentoMapper.toDomain(saved);
  }

  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }

  async existsByNombre(nombre: string, excludeId?: number): Promise<boolean> {
    const qb = this.repo.createQueryBuilder('d')
      .where('LOWER(d.nombre) = LOWER(:nombre)', { nombre });
    if (excludeId) qb.andWhere('d.id != :excludeId', { excludeId });
    return (await qb.getCount()) > 0;
  }

  async hasEmpleados(id: number): Promise<boolean> {
    const result = await this.repo.query(
      'SELECT COUNT(*) as total FROM empleados WHERE departamento_id = ?', [id],
    );
    return Number(result[0]?.total ?? 0) > 0;
  }
}
