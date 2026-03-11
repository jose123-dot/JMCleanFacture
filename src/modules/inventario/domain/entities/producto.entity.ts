import { EntityBase } from '@shared/domain/entity.base';
import { Money } from '@shared/domain/value-objects/money.value-object';

export interface ProductoProps {
  id: number;
  nombre: string;
  categoriaId: number | null;
  /** Populated by the repository when the relation is loaded. Read-only display field. */
  categoriaNombre: string | null;
  precioVenta: Money;
  costo: Money;
  stockActual: number;
  stockMinimo: number;
}

export class Producto extends EntityBase {
  readonly nombre: string;
  readonly categoriaId: number | null;
  readonly categoriaNombre: string | null;
  readonly precioVenta: Money;
  readonly costo: Money;
  readonly stockActual: number;
  readonly stockMinimo: number;

  private constructor(props: ProductoProps) {
    super(props.id);
    this.nombre = props.nombre;
    this.categoriaId = props.categoriaId;
    this.categoriaNombre = props.categoriaNombre;
    this.precioVenta = props.precioVenta;
    this.costo = props.costo;
    this.stockActual = props.stockActual;
    this.stockMinimo = props.stockMinimo;
  }

  static create(props: ProductoProps): Producto {
    return new Producto(props);
  }

  // ── stock mutations ──────────────────────────────────────────────────────────

  hasStock(cantidad: number): boolean {
    return this.stockActual >= cantidad;
  }

  withStockDescontado(cantidad: number): Producto {
    if (!this.hasStock(cantidad)) {
      throw new Error(
        `Stock insuficiente para "${this.nombre}". Disponible: ${this.stockActual}, solicitado: ${cantidad}`,
      );
    }
    return new Producto({ ...this.toProps(), stockActual: this.stockActual - cantidad });
  }

  withStockEntrada(cantidad: number): Producto {
    if (cantidad <= 0) throw new Error('La cantidad de entrada debe ser mayor a cero');
    return new Producto({ ...this.toProps(), stockActual: this.stockActual + cantidad });
  }

  withStockAjustado(nuevoStock: number): Producto {
    if (nuevoStock < 0) throw new Error('El stock no puede ser un valor negativo');
    return new Producto({ ...this.toProps(), stockActual: nuevoStock });
  }

  // ── data mutation ────────────────────────────────────────────────────────────

  withUpdatedData(
    partial: Partial<Omit<ProductoProps, 'id' | 'stockActual' | 'categoriaNombre'>>,
  ): Producto {
    return new Producto({
      ...this.toProps(),
      ...partial,
      // categoriaNombre is re-populated by repository on next read
      categoriaNombre: this.categoriaNombre,
    });
  }

  // ── queries ──────────────────────────────────────────────────────────────────

  isBelowMinimum(): boolean {
    return this.stockActual <= this.stockMinimo;
  }

  get margen(): Money {
    return this.precioVenta.subtract(this.costo);
  }

  // ── private ──────────────────────────────────────────────────────────────────

  private toProps(): ProductoProps {
    return {
      id: this.id,
      nombre: this.nombre,
      categoriaId: this.categoriaId,
      categoriaNombre: this.categoriaNombre,
      precioVenta: this.precioVenta,
      costo: this.costo,
      stockActual: this.stockActual,
      stockMinimo: this.stockMinimo,
    };
  }
}
