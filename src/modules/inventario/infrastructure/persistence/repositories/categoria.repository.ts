import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { ICategoriaRepository } from '../../../domain/ports/categoria.repository.port';
import { Categoria } from '../../../domain/entities/categoria.entity';
import { CategoriaOrmEntity } from '../orm-entities/categoria.orm-entity';
import { CategoriaMapper } from '../mappers/categoria.mapper';

@Injectable()
export class CategoriaRepository implements ICategoriaRepository {
  constructor(
    @InjectRepository(CategoriaOrmEntity)
    private readonly repo: Repository<CategoriaOrmEntity>,
  ) {}

  async findById(id: number): Promise<Categoria | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? CategoriaMapper.toDomain(orm) : null;
  }

  async findAll(): Promise<Categoria[]> {
    const orms = await this.repo.find({ order: { nombre: 'ASC' } });
    return orms.map(CategoriaMapper.toDomain);
  }

  async save(categoria: Categoria): Promise<Categoria> {
    const orm = CategoriaMapper.toOrm(categoria);
    const saved = await this.repo.save(orm);
    return CategoriaMapper.toDomain(saved);
  }

  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }

  async existsByNombre(nombre: string, excludeId?: number): Promise<boolean> {
    if (excludeId) {
      return this.repo.existsBy({ nombre, id: Not(excludeId) });
    }
    return this.repo.existsBy({ nombre });
  }

  async hasProductos(id: number): Promise<boolean> {
    const count = await this.repo.manager.count('productos', {
      where: { categoria_id: id },
    } as any);
    return count > 0;
  }
}
