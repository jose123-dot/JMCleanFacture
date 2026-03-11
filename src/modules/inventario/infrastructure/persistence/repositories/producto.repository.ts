import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, In, LessThanOrEqual, Not, Repository } from 'typeorm';
import { IProductoRepository, FindProductosFilter } from '../../../domain/ports/producto.repository.port';
import { Producto } from '../../../domain/entities/producto.entity';
import { ProductoOrmEntity } from '../orm-entities/producto.orm-entity';
import { ProductoMapper } from '../mappers/producto.mapper';

@Injectable()
export class ProductoRepository implements IProductoRepository {
  constructor(
    @InjectRepository(ProductoOrmEntity)
    private readonly repo: Repository<ProductoOrmEntity>,
  ) {}

  async findById(id: number): Promise<Producto | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? ProductoMapper.toDomain(orm) : null;
  }

  async findAll(filter?: FindProductosFilter): Promise<Producto[]> {
    const where: any[] = [];

    if (filter?.search) {
      const term = `%${filter.search}%`;
      if (filter?.categoriaId) {
        where.push({ nombre: ILike(term), categoriaId: filter.categoriaId });
      } else {
        where.push({ nombre: ILike(term) });
      }
    } else if (filter?.categoriaId) {
      where.push({ categoriaId: filter.categoriaId });
    }

    const orms = await this.repo.find({
      where: where.length ? where : undefined,
      order: { nombre: 'ASC' },
    });
    return orms.map(ProductoMapper.toDomain);
  }

  async findBajoStock(): Promise<Producto[]> {
    // stock_actual <= stock_minimo
    const orms = await this.repo
      .createQueryBuilder('p')
      .where('p.stockActual <= p.stockMinimo')
      .orderBy('p.nombre', 'ASC')
      .getMany();
    return orms.map(ProductoMapper.toDomain);
  }

  async findByIds(ids: number[]): Promise<Producto[]> {
    const orms = await this.repo.findBy({ id: In(ids) });
    return orms.map(ProductoMapper.toDomain);
  }

  async save(producto: Producto): Promise<Producto> {
    const orm = ProductoMapper.toOrm(producto);
    const saved = await this.repo.save(orm);
    return ProductoMapper.toDomain(saved);
  }

  async saveMany(productos: Producto[]): Promise<void> {
    const orms = productos.map(ProductoMapper.toOrm);
    await this.repo.save(orms);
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

  async isUsedInFacturasOrMovimientos(id: number): Promise<boolean> {
    const [facturas, movimientos] = await Promise.all([
      this.repo.query('SELECT COUNT(*) as n FROM factura_detalle WHERE producto_id = ?', [id]),
      this.repo.query('SELECT COUNT(*) as n FROM movimientos_inventario WHERE producto_id = ?', [id]),
    ]);
    return Number(facturas[0]?.n ?? 0) > 0 || Number(movimientos[0]?.n ?? 0) > 0;
  }
}
