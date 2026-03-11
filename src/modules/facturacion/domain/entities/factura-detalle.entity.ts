import { Money } from '@shared/domain/value-objects/money.value-object';

export interface FacturaDetalleProps {
  id: number;
  facturaId: number;
  productoId: number;
  cantidad: number;
  precioUnitario: Money;
}

export class FacturaDetalle {
  readonly id: number;
  readonly facturaId: number;
  readonly productoId: number;
  readonly cantidad: number;
  readonly precioUnitario: Money;
  readonly subtotal: Money;

  private constructor(props: FacturaDetalleProps) {
    this.id = props.id;
    this.facturaId = props.facturaId;
    this.productoId = props.productoId;
    this.cantidad = props.cantidad;
    this.precioUnitario = props.precioUnitario;
    this.subtotal = props.precioUnitario.multiply(props.cantidad);
  }

  static create(props: FacturaDetalleProps): FacturaDetalle {
    if (props.cantidad <= 0) {
      throw new Error('La cantidad debe ser mayor a cero');
    }
    return new FacturaDetalle(props);
  }
}
