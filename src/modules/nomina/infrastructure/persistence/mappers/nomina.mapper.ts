import { Nomina } from '../../../domain/entities/nomina.entity';
import { NominaDetalle } from '../../../domain/entities/nomina-detalle.entity';
import { NominaOrmEntity } from '../orm-entities/nomina.orm-entity';
import { NominaDetalleOrmEntity } from '../orm-entities/nomina-detalle.orm-entity';
import { Money } from '@shared/domain/value-objects/money.value-object';

export class NominaMapper {
  static toDomain(orm: NominaOrmEntity): Nomina {
    const detalles = (orm.detalles ?? []).map((d) =>
      NominaDetalle.reconstitute({
        id: d.id,
        nominaId: d.nominaId,
        empleadoId: d.empleadoId,
        conceptoId: d.conceptoId,
        nombreConcepto: d.nombreConcepto,
        tipo: d.tipo,
        montoAplicado: Money.of(d.montoAplicado),
      }),
    );

    return Nomina.reconstitute({
      id: orm.id,
      fechaProceso: orm.fechaProceso,
      periodo: orm.periodo,
      usuarioId: orm.usuarioId,
      detalles,
    });
  }

  static toOrm(domain: Nomina): NominaOrmEntity {
    const orm = new NominaOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.fechaProceso = domain.fechaProceso;
    orm.periodo = domain.periodo;
    orm.totalBruto = domain.totalBruto.toString();
    orm.totalNeto = domain.totalNeto.toString();
    orm.usuarioId = domain.usuarioId;

    orm.detalles = domain.detalles.map((d) => {
      const det = new NominaDetalleOrmEntity();
      if (d.id) det.id = d.id;
      det.empleadoId = d.empleadoId;
      det.conceptoId = d.conceptoId;
      det.nombreConcepto = d.nombreConcepto;
      det.tipo = d.tipo;
      det.montoAplicado = d.montoAplicado.toString();
      return det;
    });

    return orm;
  }
}
