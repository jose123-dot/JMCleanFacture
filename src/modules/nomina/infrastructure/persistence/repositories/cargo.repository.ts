import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ICargoRepository } from '../../../domain/ports/cargo.repository.port';
import { Cargo } from '../../../domain/entities/cargo.entity';
import { CargoOrmEntity } from '../orm-entities/cargo.orm-entity';
import { CargoMapper } from '../mappers/cargo.mapper';

@Injectable()
export class CargoRepository implements ICargoRepository {
  constructor(
    @InjectRepository(CargoOrmEntity)
    private readonly repo: Repository<CargoOrmEntity>,
  ) {}

  async findById(id: number): Promise<Cargo | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? CargoMapper.toDomain(orm) : null;
  }

  async findAll(): Promise<Cargo[]> {
    const orms = await this.repo.find({ order: { nombreCargo: 'ASC' } });
    return orms.map(CargoMapper.toDomain);
  }

  async save(cargo: Cargo): Promise<Cargo> {
    const saved = await this.repo.save(CargoMapper.toOrm(cargo));
    return CargoMapper.toDomain(saved);
  }

  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }

  async existsByNombre(nombre: string, excludeId?: number): Promise<boolean> {
    const qb = this.repo.createQueryBuilder('c')
      .where('LOWER(c.nombreCargo) = LOWER(:nombre)', { nombre });
    if (excludeId) qb.andWhere('c.id != :excludeId', { excludeId });
    return (await qb.getCount()) > 0;
  }

  async hasEmpleados(id: number): Promise<boolean> {
    const result = await this.repo.query(
      'SELECT COUNT(*) as total FROM empleados WHERE cargo_id = ?', [id],
    );
    return Number(result[0]?.total ?? 0) > 0;
  }
}
