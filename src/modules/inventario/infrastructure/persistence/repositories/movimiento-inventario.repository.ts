import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { IMovimientoInventarioRepository, FindMovimientosFilter } from '../../../domain/ports/movimiento-inventario.repository.port';
import { MovimientoInventario } from '../../../domain/entities/movimiento-inventario.entity';
import { MovimientoInventarioOrmEntity } from '../orm-entities/movimiento-inventario.orm-entity';
import { MovimientoInventarioMapper } from '../mappers/movimiento-inventario.mapper';

@Injectable()
export class MovimientoInventarioRepository implements IMovimientoInventarioRepository {
  constructor(
    @InjectRepository(MovimientoInventarioOrmEntity)
    private readonly repo: Repository<MovimientoInventarioOrmEntity>,
  ) {}

  async save(movimiento: MovimientoInventario): Promise<MovimientoInventario> {
    const orm = MovimientoInventarioMapper.toOrm(movimiento);
    const saved = await this.repo.save(orm);
    return MovimientoInventarioMapper.toDomain(saved);
  }

  async saveMany(movimientos: MovimientoInventario[]): Promise<void> {
    const orms = movimientos.map(MovimientoInventarioMapper.toOrm);
    await this.repo.save(orms);
  }

  async findByProducto(productoId: number): Promise<MovimientoInventario[]> {
    const orms = await this.repo.find({
      where: { productoId },
      order: { fecha: 'DESC' },
    });
    return orms.map(MovimientoInventarioMapper.toDomain);
  }

  async findAll(filter?: FindMovimientosFilter): Promise<MovimientoInventario[]> {
    const where: any = {};

    if (filter?.productoId) where.productoId = filter.productoId;
    if (filter?.tipo) where.tipo = filter.tipo;
    if (filter?.desde && filter?.hasta) {
      where.fecha = Between(filter.desde, filter.hasta);
    }

    const orms = await this.repo.find({
      where,
      order: { fecha: 'DESC' },
    });
    return orms.map(MovimientoInventarioMapper.toDomain);
  }
}
