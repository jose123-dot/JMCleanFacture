import { Producto } from '../entities/producto.entity';

export interface FindProductosFilter {
  search?: string;      // partial match on nombre
  categoriaId?: number;
}

export interface IProductoRepository {
  findById(id: number): Promise<Producto | null>;
  findAll(filter?: FindProductosFilter): Promise<Producto[]>;
  findBajoStock(): Promise<Producto[]>;
  save(producto: Producto): Promise<Producto>;
  saveMany(productos: Producto[]): Promise<void>;
  delete(id: number): Promise<void>;
  existsByNombre(nombre: string, excludeId?: number): Promise<boolean>;
  isUsedInFacturasOrMovimientos(id: number): Promise<boolean>;
}

export const PRODUCTO_REPOSITORY = Symbol('IProductoRepository');
