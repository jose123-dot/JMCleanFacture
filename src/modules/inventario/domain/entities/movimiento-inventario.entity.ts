import { EntityBase } from '@shared/domain/entity.base';

export type TipoMovimiento = 'Entrada' | 'Salida';

export interface MovimientoInventarioProps {
  id: number;
  productoId: number;
  tipo: TipoMovimiento;
  cantidad: number;
  motivo: string;
  fecha: Date;
  usuarioId: number;
}

export class MovimientoInventario extends EntityBase {
  readonly productoId: number;
  readonly tipo: TipoMovimiento;
  readonly cantidad: number;
  readonly motivo: string;
  readonly fecha: Date;
  readonly usuarioId: number;

  private constructor(props: MovimientoInventarioProps) {
    super(props.id);
    this.productoId = props.productoId;
    this.tipo = props.tipo;
    this.cantidad = props.cantidad;
    this.motivo = props.motivo;
    this.fecha = props.fecha;
    this.usuarioId = props.usuarioId;
  }

  static create(props: MovimientoInventarioProps): MovimientoInventario {
    return new MovimientoInventario(props);
  }

  // ── named factories ──────────────────────────────────────────────────────────

  static porVenta(productoId: number, cantidad: number, usuarioId: number): MovimientoInventario {
    return new MovimientoInventario({
      id: 0, productoId, tipo: 'Salida', cantidad,
      motivo: 'Venta', fecha: new Date(), usuarioId,
    });
  }

  static porEntrada(
    productoId: number,
    cantidad: number,
    motivo: string,
    usuarioId: number,
  ): MovimientoInventario {
    return new MovimientoInventario({
      id: 0, productoId, tipo: 'Entrada', cantidad,
      motivo, fecha: new Date(), usuarioId,
    });
  }

  static porAjuste(
    productoId: number,
    cantidad: number,
    tipo: TipoMovimiento,
    motivo: string,
    usuarioId: number,
  ): MovimientoInventario {
    return new MovimientoInventario({
      id: 0, productoId, tipo, cantidad,
      motivo, fecha: new Date(), usuarioId,
    });
  }
}
