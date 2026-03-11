import { Producto } from '../../../domain/entities/producto.entity';
import { ProductoOrmEntity } from '../orm-entities/producto.orm-entity';
import { Money } from '@shared/domain/value-objects/money.value-object';

export class ProductoMapper {
  static toDomain(orm: ProductoOrmEntity): Producto {
    return Producto.create({
      id: orm.id,
      nombre: orm.nombre,
      categoriaId: orm.categoriaId,
      categoriaNombre: orm.categoria?.nombre ?? null,
      precioVenta: Money.of(orm.precioVenta),
      costo: Money.of(orm.costo),
      stockActual: orm.stockActual,
      stockMinimo: orm.stockMinimo,
    });
  }

  static toOrm(domain: Producto): ProductoOrmEntity {
    const orm = new ProductoOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.nombre = domain.nombre;
    orm.categoriaId = domain.categoriaId;
    orm.precioVenta = domain.precioVenta.toString();
    orm.costo = domain.costo.toString();
    orm.stockActual = domain.stockActual;
    orm.stockMinimo = domain.stockMinimo;
    return orm;
  }
}
