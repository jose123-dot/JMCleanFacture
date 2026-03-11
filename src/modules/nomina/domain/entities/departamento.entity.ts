import { EntityBase } from '@shared/domain/entity.base';

export class Departamento extends EntityBase {
  readonly nombre: string;

  private constructor(id: number, nombre: string) {
    super(id);
    this.nombre = nombre;
  }

  static create(id: number, nombre: string): Departamento {
    if (!nombre?.trim()) throw new Error('El nombre del departamento es requerido');
    return new Departamento(id, nombre);
  }

  withUpdatedNombre(nombre: string): Departamento {
    if (!nombre?.trim()) throw new Error('El nombre del departamento es requerido');
    return new Departamento(this.id, nombre);
  }
}
