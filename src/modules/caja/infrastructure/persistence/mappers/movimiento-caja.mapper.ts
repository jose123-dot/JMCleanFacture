import { MovimientoCaja, TipoMovimientoCaja } from '../../../domain/entities/movimiento-caja.entity';
import { MovimientoCajaOrmEntity } from '../orm-entities/movimiento-caja.orm-entity';
import { Money } from '@shared/domain/value-objects/money.value-object';

export class MovimientoCajaMapper {
  static toDomain(orm: MovimientoCajaOrmEntity): MovimientoCaja {
    return MovimientoCaja.create({
      id: orm.id,
      cajaId: orm.cajaId,
      tipo: orm.tipo as TipoMovimientoCaja,
      monto: Money.of(orm.monto),
      concepto: orm.concepto,
      fecha: orm.fecha,
      usuarioId: orm.usuarioId,
    });
  }

  static toOrm(domain: MovimientoCaja): MovimientoCajaOrmEntity {
    const orm = new MovimientoCajaOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.cajaId = domain.cajaId;
    orm.tipo = domain.tipo;
    orm.monto = domain.monto.toString();
    orm.concepto = domain.concepto;
    orm.usuarioId = domain.usuarioId;
    return orm;
  }
}
