import { Caja } from '../../../domain/entities/caja.entity';
import { CajaOrmEntity } from '../orm-entities/caja.orm-entity';
import { Money } from '@shared/domain/value-objects/money.value-object';

export class CajaMapper {
  static toDomain(orm: CajaOrmEntity): Caja {
    return Caja.reconstitute({
      id: orm.id,
      fechaApertura: orm.fechaApertura,
      fechaCierre: orm.fechaCierre,
      montoApertura: Money.of(orm.montoApertura),
      estado: orm.estado as 'ABIERTA' | 'CERRADA',
      usuarioAperturaId: orm.usuarioAperturaId,
      usuarioCierreId: orm.usuarioCierreId,
      montoCuadreFisico: orm.montoCuadreFisico ? Money.of(orm.montoCuadreFisico) : null,
      montoEsperado: orm.montoEsperado ? Money.of(orm.montoEsperado) : null,
      diferencia: orm.diferencia ? Money.of(orm.diferencia) : null,
      observaciones: orm.observaciones,
    });
  }

  static toOrm(domain: Caja): CajaOrmEntity {
    const orm = new CajaOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.fechaCierre = domain.fechaCierre;
    orm.montoApertura = domain.montoApertura.toString();
    orm.estado = domain.estado;
    orm.usuarioAperturaId = domain.usuarioAperturaId;
    orm.usuarioCierreId = domain.usuarioCierreId;
    orm.montoCuadreFisico = domain.montoCuadreFisico?.toString() ?? null;
    orm.montoEsperado = domain.montoEsperado?.toString() ?? null;
    orm.diferencia = domain.diferencia?.toString() ?? null;
    orm.observaciones = domain.observaciones;
    return orm;
  }
}
