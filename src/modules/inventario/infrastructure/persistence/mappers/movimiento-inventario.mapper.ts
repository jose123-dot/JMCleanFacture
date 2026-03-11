import { MovimientoInventario } from '../../../domain/entities/movimiento-inventario.entity';
import { MovimientoInventarioOrmEntity } from '../orm-entities/movimiento-inventario.orm-entity';

export class MovimientoInventarioMapper {
  static toDomain(orm: MovimientoInventarioOrmEntity): MovimientoInventario {
    return MovimientoInventario.create({
      id: orm.id,
      productoId: orm.productoId,
      tipo: orm.tipo,
      cantidad: orm.cantidad,
      motivo: orm.motivo,
      fecha: orm.fecha,
      usuarioId: orm.usuarioId,
    });
  }

  static toOrm(domain: MovimientoInventario): MovimientoInventarioOrmEntity {
    const orm = new MovimientoInventarioOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.productoId = domain.productoId;
    orm.tipo = domain.tipo;
    orm.cantidad = domain.cantidad;
    orm.motivo = domain.motivo;
    orm.fecha = domain.fecha;
    orm.usuarioId = domain.usuarioId;
    return orm;
  }
}
