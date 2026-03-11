import { EntityBase } from '@shared/domain/entity.base';

export interface UsuarioProps {
  id: number;
  username: string;
  passwordHash: string;
  email: string | null;
  estado: boolean;
  fechaCreacion: Date;
  rolId: number | null;
}

export class Usuario extends EntityBase {
  readonly username: string;
  readonly passwordHash: string;
  readonly email: string | null;
  readonly estado: boolean;
  readonly fechaCreacion: Date;
  readonly rolId: number | null;

  private constructor(props: UsuarioProps) {
    super(props.id);
    this.username = props.username;
    this.passwordHash = props.passwordHash;
    this.email = props.email;
    this.estado = props.estado;
    this.fechaCreacion = props.fechaCreacion;
    this.rolId = props.rolId;
  }

  static create(props: UsuarioProps): Usuario {
    return new Usuario(props);
  }

  isActive(): boolean {
    return this.estado === true;
  }
}
