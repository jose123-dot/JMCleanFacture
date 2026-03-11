import { Factura } from '../../../domain/entities/factura.entity';
import { FacturaDetalle } from '../../../domain/entities/factura-detalle.entity';
import { FacturaOrmEntity } from '../orm-entities/factura.orm-entity';
import { FacturaDetalleOrmEntity } from '../orm-entities/factura-detalle.orm-entity';
import { Money } from '@shared/domain/value-objects/money.value-object';

export class FacturaMapper {
  static toDomain(orm: FacturaOrmEntity): Factura {
    const detalles = (orm.detalles ?? []).map((d) =>
      FacturaDetalle.create({
        id: d.id,
        facturaId: d.facturaId,
        productoId: d.productoId,
        cantidad: d.cantidad,
        precioUnitario: Money.of(d.precioUnitario),
      }),
    );

    return Factura.reconstitute({
      id: orm.id,
      fecha: orm.fecha,
      clienteId: orm.clienteId,
      usuarioId: orm.usuarioId,
      ncf: orm.ncf,
      detalles,
    });
  }

  static toOrm(domain: Factura): FacturaOrmEntity {
    const orm = new FacturaOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.fecha = domain.fecha;
    orm.clienteId = domain.clienteId;
    orm.usuarioId = domain.usuarioId;
    orm.ncf = domain.ncf ?? '';
    orm.totalItbis = domain.totalItbis.toString();
    orm.totalFactura = domain.totalFactura.toString();

    orm.detalles = domain.detalles.map((d) => {
      const det = new FacturaDetalleOrmEntity();
      if (d.id) det.id = d.id;
      det.productoId = d.productoId;
      det.cantidad = d.cantidad;
      det.precioUnitario = d.precioUnitario.toString();
      det.subtotal = d.subtotal.toString();
      return det;
    });

    return orm;
  }
}
