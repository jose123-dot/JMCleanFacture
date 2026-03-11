import { ConceptoSalarial } from '../entities/concepto-salarial.entity';

export interface IConceptoSalarialRepository {
  findById(id: number): Promise<ConceptoSalarial | null>;
  findAll(): Promise<ConceptoSalarial[]>;
  findByIds(ids: number[]): Promise<ConceptoSalarial[]>;
  save(concepto: ConceptoSalarial): Promise<ConceptoSalarial>;
  delete(id: number): Promise<void>;
  existsByNombre(nombre: string, excludeId?: number): Promise<boolean>;
}

export const CONCEPTO_SALARIAL_REPOSITORY = Symbol('IConceptoSalarialRepository');
