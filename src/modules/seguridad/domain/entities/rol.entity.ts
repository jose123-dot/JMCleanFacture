import { EntityBase } from '@shared/domain/entity.base';
import { Privilegio } from './privilegio.entity';

export interface RolProps {
  id: number;
  nombreRol: string;
  descripcion: string | null;
  privilegios: Privilegio[];
}

export class Rol extends EntityBase {
  readonly nombreRol: string;
  readonly descripcion: string | null;
  readonly privilegios: readonly Privilegio[];

  private constructor(props: RolProps) {
    super(props.id);
    this.nombreRol = props.nombreRol;
    this.descripcion = props.descripcion;
    this.privilegios = Object.freeze([...props.privilegios]);
  }

  static create(props: RolProps): Rol {
    return new Rol(props);
  }

  hasPrivilegio(codigo: string): boolean {
    return this.privilegios.some((p) => p.codigo === codigo);
  }

  hasAllPrivilegios(codigos: string[]): boolean {
    return codigos.every((c) => this.hasPrivilegio(c));
  }
}
