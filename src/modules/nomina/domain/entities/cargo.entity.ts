import { EntityBase } from '@shared/domain/entity.base';
import { Money } from '@shared/domain/value-objects/money.value-object';

export interface CargoProps {
  id: number;
  nombreCargo: string;
  salarioBase: Money;
}

export class Cargo extends EntityBase {
  readonly nombreCargo: string;
  readonly salarioBase: Money;

  private constructor(props: CargoProps) {
    super(props.id);
    this.nombreCargo = props.nombreCargo;
    this.salarioBase = props.salarioBase;
  }

  static create(props: CargoProps): Cargo {
    if (!props.nombreCargo?.trim()) throw new Error('El nombre del cargo es requerido');
    if (props.salarioBase.toNumber() <= 0) throw new Error('El salario base debe ser mayor a cero');
    return new Cargo(props);
  }

  withUpdatedData(partial: Partial<Omit<CargoProps, 'id'>>): Cargo {
    return new Cargo({
      id: this.id,
      nombreCargo: partial.nombreCargo ?? this.nombreCargo,
      salarioBase: partial.salarioBase ?? this.salarioBase,
    });
  }
}
