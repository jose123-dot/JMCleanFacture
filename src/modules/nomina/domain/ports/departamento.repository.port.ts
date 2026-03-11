import { Departamento } from '../entities/departamento.entity';

export interface IDepartamentoRepository {
  findById(id: number): Promise<Departamento | null>;
  findAll(): Promise<Departamento[]>;
  save(departamento: Departamento): Promise<Departamento>;
  delete(id: number): Promise<void>;
  existsByNombre(nombre: string, excludeId?: number): Promise<boolean>;
  hasEmpleados(id: number): Promise<boolean>;
}

export const DEPARTAMENTO_REPOSITORY = Symbol('IDepartamentoRepository');
