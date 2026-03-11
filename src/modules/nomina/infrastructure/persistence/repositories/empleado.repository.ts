import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { IEmpleadoRepository, FindEmpleadosFilter } from '../../../domain/ports/empleado.repository.port';
import { Empleado } from '../../../domain/entities/empleado.entity';
import { EmpleadoOrmEntity } from '../orm-entities/empleado.orm-entity';
import { EmpleadoMapper } from '../mappers/empleado.mapper';

@Injectable()
export class EmpleadoRepository implements IEmpleadoRepository {
  constructor(
    @InjectRepository(EmpleadoOrmEntity)
    private readonly repo: Repository<EmpleadoOrmEntity>,
  ) {}

  async findById(id: number): Promise<Empleado | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? EmpleadoMapper.toDomain(orm) : null;
  }

  async findAll(filter?: FindEmpleadosFilter): Promise<Empleado[]> {
    const qb = this.repo.createQueryBuilder('e')
      .leftJoinAndSelect('e.departamento', 'dep')
      .leftJoinAndSelect('e.cargo', 'cargo')
      .orderBy('e.apellido', 'ASC')
      .addOrderBy('e.nombre', 'ASC');

    if (filter?.estado) qb.andWhere('e.estado = :estado', { estado: filter.estado });
    if (filter?.departamentoId) qb.andWhere('e.departamentoId = :dId', { dId: filter.departamentoId });
    if (filter?.cargoId) qb.andWhere('e.cargoId = :cId', { cId: filter.cargoId });
    if (filter?.search) {
      const like = `%${filter.search}%`;
      qb.andWhere(
        '(e.nombre LIKE :s OR e.apellido LIKE :s OR e.cedula LIKE :s)',
        { s: like },
      );
    }

    const orms = await qb.getMany();
    return orms.map(EmpleadoMapper.toDomain);
  }

  async findActivos(): Promise<Empleado[]> {
    const orms = await this.repo.find({
      where: { estado: 'Activo' },
      relations: ['departamento', 'cargo'],
    });
    return orms.map(EmpleadoMapper.toDomain);
  }

  async save(empleado: Empleado): Promise<Empleado> {
    const saved = await this.repo.save(EmpleadoMapper.toOrm(empleado));
    // Reload with relations so display fields are populated
    const reloaded = await this.repo.findOneBy({ id: saved.id });
    return EmpleadoMapper.toDomain(reloaded!);
  }

  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }

  async existsByCedula(cedula: string, excludeId?: number): Promise<boolean> {
    const qb = this.repo.createQueryBuilder('e')
      .where('e.cedula = :cedula', { cedula });
    if (excludeId) qb.andWhere('e.id != :excludeId', { excludeId });
    return (await qb.getCount()) > 0;
  }

  async hasNominas(id: number): Promise<boolean> {
    const result = await this.repo.query(
      'SELECT COUNT(*) as total FROM nomina_detalle WHERE empleado_id = ?', [id],
    );
    return Number(result[0]?.total ?? 0) > 0;
  }
}
