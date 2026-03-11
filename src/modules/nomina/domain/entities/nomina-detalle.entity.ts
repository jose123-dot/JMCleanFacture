import { Money } from '@shared/domain/value-objects/money.value-object';

export interface NominaDetalleProps {
  id: number;
  nominaId: number;
  empleadoId: number;
  conceptoId: number;
  nombreConcepto: string;
  tipo: 'Ingreso' | 'Deduccion';
  montoAplicado: Money;
}

export class NominaDetalle {
  readonly id: number;
  readonly nominaId: number;
  readonly empleadoId: number;
  readonly conceptoId: number;
  readonly nombreConcepto: string;
  readonly tipo: 'Ingreso' | 'Deduccion';
  readonly montoAplicado: Money;

  private constructor(props: NominaDetalleProps) {
    this.id = props.id;
    this.nominaId = props.nominaId;
    this.empleadoId = props.empleadoId;
    this.conceptoId = props.conceptoId;
    this.nombreConcepto = props.nombreConcepto;
    this.tipo = props.tipo;
    this.montoAplicado = props.montoAplicado;
  }

  /** Factory for new details (id and nominaId assigned by persistence layer). */
  static create(props: Omit<NominaDetalleProps, 'id' | 'nominaId'>): NominaDetalle {
    return new NominaDetalle({ ...props, id: 0, nominaId: 0 });
  }

  /** Factory for reconstituting from persistence. */
  static reconstitute(props: NominaDetalleProps): NominaDetalle {
    return new NominaDetalle(props);
  }
}
