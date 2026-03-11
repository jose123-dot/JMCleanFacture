import { Categoria } from '../entities/categoria.entity';

export interface ICategoriaRepository {
  findById(id: number): Promise<Categoria | null>;
  findAll(): Promise<Categoria[]>;
  save(categoria: Categoria): Promise<Categoria>;
  delete(id: number): Promise<void>;
  existsByNombre(nombre: string, excludeId?: number): Promise<boolean>;
  hasProductos(id: number): Promise<boolean>;
}

export const CATEGORIA_REPOSITORY = Symbol('ICategoriaRepository');
