import { EntityBase } from '@shared/domain/entity.base';
import { RncCedula } from '@shared/domain/value-objects/rnc-cedula.value-object';

export interface ClienteProps {
  id: number;
  nombre: string;
  rncCedula: RncCedula | null;
  direccion: string | null;
}

export class Cliente extends EntityBase {
  readonly nombre: string;
  readonly rncCedula: RncCedula | null;
  readonly direccion: string | null;

  private constructor(props: ClienteProps) {
    super(props.id);
    this.nombre = props.nombre;
    this.rncCedula = props.rncCedula;
    this.direccion = props.direccion;
  }

  static create(props: ClienteProps): Cliente {
    if (!props.nombre?.trim()) {
      throw new Error('El nombre del cliente es requerido');
    }
    return new Cliente(props);
  }

  withUpdatedData(partial: Partial<Omit<ClienteProps, 'id'>>): Cliente {
    return new Cliente({
      id: this.id,
      nombre: partial.nombre ?? this.nombre,
      rncCedula: partial.rncCedula !== undefined ? partial.rncCedula : this.rncCedula,
      direccion: partial.direccion !== undefined ? partial.direccion : this.direccion,
    });
  }

  isPersonaFisica(): boolean {
    return this.rncCedula?.isPersonaFisica() ?? false;
  }

  isPersonaJuridica(): boolean {
    return this.rncCedula?.isPersonaJuridica() ?? false;
  }
}
