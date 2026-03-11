import { EntityBase } from '@shared/domain/entity.base';
import { Money } from '@shared/domain/value-objects/money.value-object';

export type TipoMovimientoCaja = 'INGRESO' | 'EGRESO';

export interface MovimientoCajaProps {
  id: number;
  cajaId: number;
  tipo: TipoMovimientoCaja;
  monto: Money;
  concepto: string;
  fecha: Date;
  usuarioId: number;
}

export class MovimientoCaja extends EntityBase {
  readonly cajaId: number;
  readonly tipo: TipoMovimientoCaja;
  readonly monto: Money;
  readonly concepto: string;
  readonly fecha: Date;
  readonly usuarioId: number;

  private constructor(props: MovimientoCajaProps) {
    super(props.id);
    this.cajaId = props.cajaId;
    this.tipo = props.tipo;
    this.monto = props.monto;
    this.concepto = props.concepto;
    this.fecha = props.fecha;
    this.usuarioId = props.usuarioId;
  }

  static create(props: MovimientoCajaProps): MovimientoCaja {
    if (props.monto.lessThan(Money.of(0))) {
      throw new Error('El monto de un movimiento de caja no puede ser negativo');
    }
    return new MovimientoCaja(props);
  }
}
