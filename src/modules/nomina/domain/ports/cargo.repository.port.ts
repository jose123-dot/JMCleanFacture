import { Cargo } from '../entities/cargo.entity';

export interface ICargoRepository {
  findById(id: number): Promise<Cargo | null>;
  findAll(): Promise<Cargo[]>;
  save(cargo: Cargo): Promise<Cargo>;
  delete(id: number): Promise<void>;
  existsByNombre(nombre: string, excludeId?: number): Promise<boolean>;
  hasEmpleados(id: number): Promise<boolean>;
}

export const CARGO_REPOSITORY = Symbol('ICargoRepository');
