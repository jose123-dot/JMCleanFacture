import { Cliente } from '../entities/cliente.entity';

export interface FindClientesFilter {
  search?: string; // busca en nombre y rnc_cedula
}

export interface IClienteRepository {
  findById(id: number): Promise<Cliente | null>;
  findAll(filter?: FindClientesFilter): Promise<Cliente[]>;
  findByRncCedula(rncCedula: string): Promise<Cliente | null>;
  save(cliente: Cliente): Promise<Cliente>;
  delete(id: number): Promise<void>;
  hasFacturas(id: number): Promise<boolean>;
}

export const CLIENTE_REPOSITORY = Symbol('IClienteRepository');
