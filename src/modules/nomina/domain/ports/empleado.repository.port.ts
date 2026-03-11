import { Empleado } from '../entities/empleado.entity';

export interface FindEmpleadosFilter {
  search?: string;         // nombre, apellido, cédula (partial)
  departamentoId?: number;
  cargoId?: number;
  estado?: string;         // 'Activo' | 'Inactivo'
}

export interface IEmpleadoRepository {
  findById(id: number): Promise<Empleado | null>;
  findAll(filter?: FindEmpleadosFilter): Promise<Empleado[]>;
  findActivos(): Promise<Empleado[]>;
  save(empleado: Empleado): Promise<Empleado>;
  delete(id: number): Promise<void>;
  existsByCedula(cedula: string, excludeId?: number): Promise<boolean>;
  hasNominas(id: number): Promise<boolean>;
}

export const EMPLEADO_REPOSITORY = Symbol('IEmpleadoRepository');
