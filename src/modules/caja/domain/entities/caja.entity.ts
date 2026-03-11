import { EntityBase } from '@shared/domain/entity.base';
import { Money } from '@shared/domain/value-objects/money.value-object';

export type EstadoCaja = 'ABIERTA' | 'CERRADA';

export interface CajaProps {
  id: number;
  fechaApertura: Date;
  fechaCierre: Date | null;
  montoApertura: Money;
  estado: EstadoCaja;
  usuarioAperturaId: number;
  usuarioCierreId: number | null;
  montoCuadreFisico: Money | null;
  montoEsperado: Money | null;
  diferencia: Money | null;
  observaciones: string | null;
}

export class Caja extends EntityBase {
  readonly fechaApertura: Date;
  readonly fechaCierre: Date | null;
  readonly montoApertura: Money;
  readonly estado: EstadoCaja;
  readonly usuarioAperturaId: number;
  readonly usuarioCierreId: number | null;
  readonly montoCuadreFisico: Money | null;
  readonly montoEsperado: Money | null;
  readonly diferencia: Money | null;
  readonly observaciones: string | null;

  private constructor(props: CajaProps) {
    super(props.id);
    this.fechaApertura = props.fechaApertura;
    this.fechaCierre = props.fechaCierre;
    this.montoApertura = props.montoApertura;
    this.estado = props.estado;
    this.usuarioAperturaId = props.usuarioAperturaId;
    this.usuarioCierreId = props.usuarioCierreId;
    this.montoCuadreFisico = props.montoCuadreFisico;
    this.montoEsperado = props.montoEsperado;
    this.diferencia = props.diferencia;
    this.observaciones = props.observaciones;
  }

  static abrir(montoApertura: Money, usuarioId: number): Caja {
    return new Caja({
      id: 0,
      fechaApertura: new Date(),
      fechaCierre: null,
      montoApertura,
      estado: 'ABIERTA',
      usuarioAperturaId: usuarioId,
      usuarioCierreId: null,
      montoCuadreFisico: null,
      montoEsperado: null,
      diferencia: null,
      observaciones: null,
    });
  }

  static reconstitute(props: CajaProps): Caja {
    return new Caja(props);
  }

  isAbierta(): boolean {
    return this.estado === 'ABIERTA';
  }

  /**
   * Cierra la caja calculando la diferencia entre lo esperado y lo físico.
   * @param montoFisico  Monto contado físicamente por el cajero
   * @param montoEsperado Calculado fuera del dominio (apertura + ingresos − egresos)
   * @param usuarioId    Usuario que ejecuta el cierre
   * @param observaciones Nota opcional del cajero
   */
  cerrar(
    montoFisico: Money,
    montoEsperado: Money,
    usuarioId: number,
    observaciones?: string,
  ): Caja {
    if (!this.isAbierta()) {
      throw new Error('La caja ya está cerrada');
    }
    return new Caja({
      id: this.id,
      fechaApertura: this.fechaApertura,
      fechaCierre: new Date(),
      montoApertura: this.montoApertura,
      estado: 'CERRADA',
      usuarioAperturaId: this.usuarioAperturaId,
      usuarioCierreId: usuarioId,
      montoCuadreFisico: montoFisico,
      montoEsperado,
      diferencia: montoEsperado.subtract(montoFisico),
      observaciones: observaciones ?? null,
    });
  }
}
