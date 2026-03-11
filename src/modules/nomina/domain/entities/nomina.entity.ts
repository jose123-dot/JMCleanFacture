import { EntityBase } from '@shared/domain/entity.base';
import { Money } from '@shared/domain/value-objects/money.value-object';
import { NominaDetalle } from './nomina-detalle.entity';

export interface NominaProps {
  id: number;
  fechaProceso: Date;
  periodo: string;
  usuarioId: number;
  detalles: NominaDetalle[];
}

export class Nomina extends EntityBase {
  readonly fechaProceso: Date;
  readonly periodo: string;
  readonly usuarioId: number;
  readonly detalles: readonly NominaDetalle[];
  readonly totalBruto: Money;
  readonly totalNeto: Money;

  private constructor(props: NominaProps) {
    super(props.id);
    this.fechaProceso = props.fechaProceso;
    this.periodo = props.periodo;
    this.usuarioId = props.usuarioId;
    this.detalles = Object.freeze([...props.detalles]);

    this.totalBruto = this.detalles
      .filter((d) => d.tipo === 'Ingreso')
      .reduce((acc, d) => acc.add(d.montoAplicado), Money.zero());

    const totalDeducciones = this.detalles
      .filter((d) => d.tipo === 'Deduccion')
      .reduce((acc, d) => acc.add(d.montoAplicado), Money.zero());

    this.totalNeto = this.totalBruto.subtract(totalDeducciones);
  }

  static create(props: Omit<NominaProps, 'id'>): Nomina {
    return new Nomina({ ...props, id: 0 });
  }

  static reconstitute(props: NominaProps): Nomina {
    return new Nomina(props);
  }
}
