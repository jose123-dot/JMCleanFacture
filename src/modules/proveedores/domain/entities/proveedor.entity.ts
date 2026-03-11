import { EntityBase } from '@shared/domain/entity.base';
import { RncCedula } from '@shared/domain/value-objects/rnc-cedula.value-object';

export interface ProveedorProps {
  id: number;
  nombreEmpresa: string;
  rncCedula: RncCedula | null;
  telefono: string | null;
}

export class Proveedor extends EntityBase {
  readonly nombreEmpresa: string;
  readonly rncCedula: RncCedula | null;
  readonly telefono: string | null;

  private constructor(props: ProveedorProps) {
    super(props.id);
    this.nombreEmpresa = props.nombreEmpresa;
    this.rncCedula = props.rncCedula;
    this.telefono = props.telefono;
  }

  static create(props: ProveedorProps): Proveedor {
    if (!props.nombreEmpresa?.trim()) {
      throw new Error('El nombre de la empresa es requerido');
    }
    return new Proveedor(props);
  }

  withUpdatedData(partial: Partial<Omit<ProveedorProps, 'id'>>): Proveedor {
    return new Proveedor({
      id: this.id,
      nombreEmpresa: partial.nombreEmpresa ?? this.nombreEmpresa,
      rncCedula: partial.rncCedula !== undefined ? partial.rncCedula : this.rncCedula,
      telefono: partial.telefono !== undefined ? partial.telefono : this.telefono,
    });
  }
}
