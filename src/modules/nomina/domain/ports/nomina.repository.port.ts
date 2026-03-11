import { Nomina } from '../entities/nomina.entity';

export interface INominaRepository {
  save(nomina: Nomina): Promise<Nomina>;
  findById(id: number): Promise<Nomina | null>;
  findAll(): Promise<Nomina[]>;
  existsByPeriodo(periodo: string): Promise<boolean>;
}

export const NOMINA_REPOSITORY = Symbol('INominaRepository');
