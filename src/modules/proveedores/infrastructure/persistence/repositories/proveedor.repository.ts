import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { IProveedorRepository, FindProveedoresFilter } from '../../../domain/ports/proveedor.repository.port';
import { Proveedor } from '../../../domain/entities/proveedor.entity';
import { ProveedorOrmEntity } from '../orm-entities/proveedor.orm-entity';
import { ProveedorMapper } from '../mappers/proveedor.mapper';

@Injectable()
export class ProveedorRepository implements IProveedorRepository {
  constructor(
    @InjectRepository(ProveedorOrmEntity)
    private readonly repo: Repository<ProveedorOrmEntity>,
  ) {}

  async findById(id: number): Promise<Proveedor | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? ProveedorMapper.toDomain(orm) : null;
  }

  async findAll(filter?: FindProveedoresFilter): Promise<Proveedor[]> {
    if (filter?.search) {
      const term = `%${filter.search}%`;
      const orms = await this.repo.find({
        where: [
          { nombreEmpresa: ILike(term) },
          { rncCedula: ILike(term) },
        ],
        order: { nombreEmpresa: 'ASC' },
      });
      return orms.map(ProveedorMapper.toDomain);
    }

    const orms = await this.repo.find({ order: { nombreEmpresa: 'ASC' } });
    return orms.map(ProveedorMapper.toDomain);
  }

  async findByRncCedula(rncCedula: string): Promise<Proveedor | null> {
    const orm = await this.repo.findOneBy({ rncCedula });
    return orm ? ProveedorMapper.toDomain(orm) : null;
  }

  async save(proveedor: Proveedor): Promise<Proveedor> {
    const orm = ProveedorMapper.toOrm(proveedor);
    const saved = await this.repo.save(orm);
    return ProveedorMapper.toDomain(saved);
  }

  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
