import { Rol } from '../entities/rol.entity';
import { Privilegio } from '../entities/privilegio.entity';

export interface IRolRepository {
  findAll(): Promise<Rol[]>;
  findById(id: number): Promise<Rol | null>;
  findByNombre(nombre: string): Promise<Rol | null>;
  findByUsuarioId(usuarioId: number): Promise<Rol | null>;
  save(rol: Rol): Promise<Rol>;
  update(id: number, data: Partial<{ nombreRol: string; descripcion: string | null }>): Promise<Rol>;
  delete(id: number): Promise<void>;
  addPrivilegio(rolId: number, privilegioId: number): Promise<void>;
  removePrivilegio(rolId: number, privilegioId: number): Promise<void>;
  findAllPrivilegios(): Promise<Privilegio[]>;
  findPrivilegioById(id: number): Promise<Privilegio | null>;
  findPrivilegioByNombre(nombre: string): Promise<Privilegio | null>;
  savePrivilegio(privilegio: Privilegio): Promise<Privilegio>;
  updatePrivilegio(id: number, data: Partial<{ codigo: string; nombre: string; descripcion: string | null }>): Promise<Privilegio>;
  deletePrivilegio(id: number): Promise<void>;
}

export const ROL_REPOSITORY = Symbol('IRolRepository');
