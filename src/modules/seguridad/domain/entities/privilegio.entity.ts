import { EntityBase } from '@shared/domain/entity.base';

export interface PrivilegioProps {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
}

export class Privilegio extends EntityBase {
  readonly codigo: string;
  readonly nombre: string;
  readonly descripcion: string | null;

  private constructor(props: PrivilegioProps) {
    super(props.id);
    this.codigo = props.codigo;
    this.nombre = props.nombre;
    this.descripcion = props.descripcion;
  }

  static create(props: PrivilegioProps): Privilegio {
    return new Privilegio(props);
  }
}
