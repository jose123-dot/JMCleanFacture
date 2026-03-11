import { Caja } from '../entities/caja.entity';

export interface ICajaRepository {
  findAll(): Promise<Caja[]>;
  findById(id: number): Promise<Caja | null>;
  findCajaAbierta(): Promise<Caja | null>;
  save(caja: Caja): Promise<Caja>;
}

export const CAJA_REPOSITORY = Symbol('ICajaRepository');
