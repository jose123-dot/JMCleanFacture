import { Proveedor } from '../entities/proveedor.entity';

export interface FindProveedoresFilter {
  search?: string; // busca en nombre_empresa y rnc_cedula
}

export interface IProveedorRepository {
  findById(id: number): Promise<Proveedor | null>;
  findAll(filter?: FindProveedoresFilter): Promise<Proveedor[]>;
  findByRncCedula(rncCedula: string): Promise<Proveedor | null>;
  save(proveedor: Proveedor): Promise<Proveedor>;
  delete(id: number): Promise<void>;
}

export const PROVEEDOR_REPOSITORY = Symbol('IProveedorRepository');
