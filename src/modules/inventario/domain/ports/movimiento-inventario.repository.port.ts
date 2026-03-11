import { MovimientoInventario, TipoMovimiento } from '../entities/movimiento-inventario.entity';

export interface FindMovimientosFilter {
  productoId?: number;
  tipo?: TipoMovimiento;
  desde?: Date;
  hasta?: Date;
}

export interface IMovimientoInventarioRepository {
  save(movimiento: MovimientoInventario): Promise<MovimientoInventario>;
  saveMany(movimientos: MovimientoInventario[]): Promise<void>;
  findByProducto(productoId: number): Promise<MovimientoInventario[]>;
  findAll(filter?: FindMovimientosFilter): Promise<MovimientoInventario[]>;
}

export const MOVIMIENTO_INVENTARIO_REPOSITORY = Symbol('IMovimientoInventarioRepository');
