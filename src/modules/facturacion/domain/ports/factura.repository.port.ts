import { Factura } from '../entities/factura.entity';

export interface IFacturaRepository {
  save(factura: Factura): Promise<Factura>;
  findById(id: number): Promise<Factura | null>;
  findAll(): Promise<Factura[]>;
  findByCliente(clienteId: number): Promise<Factura[]>;
}

export const FACTURA_REPOSITORY = Symbol('IFacturaRepository');
