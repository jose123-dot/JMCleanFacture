import { EntityBase } from '@shared/domain/entity.base';

export interface CategoriaProps {
  id: number;
  nombre: string;
}

export class Categoria extends EntityBase {
  readonly nombre: string;

  private constructor(props: CategoriaProps) {
    super(props.id);
    this.nombre = props.nombre;
  }

  static create(props: CategoriaProps): Categoria {
    if (!props.nombre?.trim()) throw new Error('El nombre de la categoría es requerido');
    return new Categoria(props);
  }

  withUpdatedNombre(nombre: string): Categoria {
    if (!nombre?.trim()) throw new Error('El nombre de la categoría es requerido');
    return new Categoria({ id: this.id, nombre });
  }
}
