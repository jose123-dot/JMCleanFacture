import { MovimientoCaja, TipoMovimientoCaja } from '../entities/movimiento-caja.entity';
import { Money } from '@shared/domain/value-objects/money.value-object';

export interface MovimientoCajaFilters {
  cajaId?: number;
  tipo?: TipoMovimientoCaja;
  desde?: Date;
  hasta?: Date;
}

export interface IMovimientoCajaRepository {
  findByCajaId(cajaId: number): Promise<MovimientoCaja[]>;
  findAll(filters?: MovimientoCajaFilters): Promise<MovimientoCaja[]>;
  sumarPorTipo(cajaId: number, tipo: TipoMovimientoCaja): Promise<Money>;
  save(movimiento: MovimientoCaja): Promise<MovimientoCaja>;
}

export const MOVIMIENTO_CAJA_REPOSITORY = Symbol('IMovimientoCajaRepository');
