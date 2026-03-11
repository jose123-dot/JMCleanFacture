import { EntityBase } from '@shared/domain/entity.base';
import { Money } from '@shared/domain/value-objects/money.value-object';
import { FacturaDetalle } from './factura-detalle.entity';

const ITBIS_RATE = 0.18; // 18% ITBIS República Dominicana

export interface FacturaProps {
  id: number;
  fecha: Date;
  clienteId: number;
  usuarioId: number;
  ncf: string | null;
  detalles: FacturaDetalle[];
}

export class Factura extends EntityBase {
  readonly fecha: Date;
  readonly clienteId: number;
  readonly usuarioId: number;
  readonly ncf: string | null;
  readonly detalles: readonly FacturaDetalle[];
  readonly totalItbis: Money;
  readonly totalFactura: Money;

  private constructor(props: FacturaProps) {
    super(props.id);
    this.fecha = props.fecha;
    this.clienteId = props.clienteId;
    this.usuarioId = props.usuarioId;
    this.ncf = props.ncf;
    this.detalles = Object.freeze([...props.detalles]);

    const subtotalBruto = this.detalles.reduce(
      (acc, d) => acc.add(d.subtotal),
      Money.zero(),
    );
    this.totalItbis = subtotalBruto.percentage(ITBIS_RATE * 100);
    this.totalFactura = subtotalBruto.add(this.totalItbis);
  }

  static create(props: Omit<FacturaProps, 'id'>): Factura {
    if (!props.detalles.length) {
      throw new Error('Una factura debe tener al menos un detalle');
    }
    return new Factura({ ...props, id: 0 });
  }

  static reconstitute(props: FacturaProps): Factura {
    return new Factura(props);
  }
}
