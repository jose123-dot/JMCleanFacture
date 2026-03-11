import { Usuario } from '../entities/usuario.entity';

export interface IUsuarioRepository {
  findAll(): Promise<Usuario[]>;
  findByUsername(username: string): Promise<Usuario | null>;
  findByEmail(email: string): Promise<Usuario | null>;
  findById(id: number): Promise<Usuario | null>;
  save(usuario: Usuario): Promise<Usuario>;
  existsByUsername(username: string): Promise<boolean>;
}

export const USUARIO_REPOSITORY = Symbol('IUsuarioRepository');
