import { EntityBase } from '@shared/domain/entity.base';
import { Money } from '@shared/domain/value-objects/money.value-object';

export type EstadoEmpleado = 'Activo' | 'Inactivo';

export interface EmpleadoProps {
  id: number;
  nombre: string;
  apellido: string;
  cedula: string;
  fechaIngreso: Date;
  departamentoId: number | null;
  /** Populated by repository via eager relation — display only. */
  departamentoNombre: string | null;
  cargoId: number | null;
  /** Populated by repository via eager relation — display only. */
  cargoNombre: string | null;
  salarioBase: Money;
  estado: EstadoEmpleado;
}

export class Empleado extends EntityBase {
  readonly nombre: string;
  readonly apellido: string;
  readonly cedula: string;
  readonly fechaIngreso: Date;
  readonly departamentoId: number | null;
  readonly departamentoNombre: string | null;
  readonly cargoId: number | null;
  readonly cargoNombre: string | null;
  readonly salarioBase: Money;
  readonly estado: EstadoEmpleado;

  private constructor(props: EmpleadoProps) {
    super(props.id);
    this.nombre = props.nombre;
    this.apellido = props.apellido;
    this.cedula = props.cedula;
    this.fechaIngreso = props.fechaIngreso;
    this.departamentoId = props.departamentoId;
    this.departamentoNombre = props.departamentoNombre;
    this.cargoId = props.cargoId;
    this.cargoNombre = props.cargoNombre;
    this.salarioBase = props.salarioBase;
    this.estado = props.estado;
  }

  static create(props: EmpleadoProps): Empleado {
    return new Empleado(props);
  }

  // ── queries ──────────────────────────────────────────────────────────────────

  get nombreCompleto(): string {
    return `${this.nombre} ${this.apellido}`;
  }

  isActivo(): boolean {
    return this.estado === 'Activo';
  }

  // ── mutations ─────────────────────────────────────────────────────────────────

  withUpdatedData(
    partial: Partial<Omit<EmpleadoProps, 'id' | 'estado' | 'departamentoNombre' | 'cargoNombre'>>,
  ): Empleado {
    return new Empleado({
      ...this.toProps(),
      ...partial,
      departamentoNombre: this.departamentoNombre,
      cargoNombre: this.cargoNombre,
    });
  }

  darDeBaja(): Empleado {
    if (!this.isActivo()) throw new Error(`El empleado "${this.nombreCompleto}" ya está inactivo`);
    return new Empleado({ ...this.toProps(), estado: 'Inactivo' });
  }

  reactivar(): Empleado {
    if (this.isActivo()) throw new Error(`El empleado "${this.nombreCompleto}" ya está activo`);
    return new Empleado({ ...this.toProps(), estado: 'Activo' });
  }

  // ── private ───────────────────────────────────────────────────────────────────

  private toProps(): EmpleadoProps {
    return {
      id: this.id,
      nombre: this.nombre,
      apellido: this.apellido,
      cedula: this.cedula,
      fechaIngreso: this.fechaIngreso,
      departamentoId: this.departamentoId,
      departamentoNombre: this.departamentoNombre,
      cargoId: this.cargoId,
      cargoNombre: this.cargoNombre,
      salarioBase: this.salarioBase,
      estado: this.estado,
    };
  }
}
