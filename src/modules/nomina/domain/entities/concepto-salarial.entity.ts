import { EntityBase } from '@shared/domain/entity.base';
import { Money } from '@shared/domain/value-objects/money.value-object';

export type TipoConcepto = 'Ingreso' | 'Deduccion';

export interface ConceptoSalarialProps {
  id: number;
  nombre: string;
  tipo: TipoConcepto;
  montoFijo: Money;
  porcentaje: number; // 0–100
}

export class ConceptoSalarial extends EntityBase {
  readonly nombre: string;
  readonly tipo: TipoConcepto;
  readonly montoFijo: Money;
  readonly porcentaje: number;

  private constructor(props: ConceptoSalarialProps) {
    super(props.id);
    this.nombre = props.nombre;
    this.tipo = props.tipo;
    this.montoFijo = props.montoFijo;
    this.porcentaje = props.porcentaje;
  }

  static create(props: ConceptoSalarialProps): ConceptoSalarial {
    if (!props.nombre?.trim()) throw new Error('El nombre del concepto es requerido');
    if (props.montoFijo.toNumber() === 0 && props.porcentaje === 0) {
      throw new Error('El concepto debe tener monto fijo o porcentaje mayor a cero');
    }
    if (props.montoFijo.toNumber() > 0 && props.porcentaje > 0) {
      throw new Error('El concepto no puede tener monto fijo y porcentaje al mismo tiempo');
    }
    return new ConceptoSalarial(props);
  }

  withUpdatedData(partial: Partial<Omit<ConceptoSalarialProps, 'id'>>): ConceptoSalarial {
    return ConceptoSalarial.create({
      id: this.id,
      nombre: partial.nombre ?? this.nombre,
      tipo: partial.tipo ?? this.tipo,
      montoFijo: partial.montoFijo ?? this.montoFijo,
      porcentaje: partial.porcentaje ?? this.porcentaje,
    });
  }

  /**
   * Domain method: calculates the amount to apply based on the employee's gross salary.
   */
  aplicar(salarioBruto: Money): Money {
    if (this.montoFijo.toNumber() > 0) return this.montoFijo;
    return salarioBruto.percentage(this.porcentaje);
  }
}
