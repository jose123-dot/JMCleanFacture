import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

export interface GastoCajaRow {
  id: number;
  cajaId: number;
  fechaAperturaCaja: Date;
  tipo: string;
  monto: string;
  concepto: string;
  fecha: Date;
  usuarioId: number;
}

export interface ResumenGastosCaja {
  totalIngresos: string;
  totalEgresos: string;
  movimientos: GastoCajaRow[];
}

@Injectable()
export class GastosCajaUseCase {
  constructor(private readonly dataSource: DataSource) {}

  async execute(desde: Date, hasta: Date): Promise<ResumenGastosCaja> {
    const movimientos = await this.dataSource.query<GastoCajaRow[]>(
      `
      SELECT
        m.id,
        m.caja_id             AS cajaId,
        c.fecha_apertura      AS fechaAperturaCaja,
        m.tipo,
        m.monto,
        m.concepto,
        m.fecha,
        m.usuario_id          AS usuarioId
      FROM movimientos_caja m
      INNER JOIN cajas c ON c.id = m.caja_id
      WHERE m.fecha BETWEEN ? AND ?
      ORDER BY m.fecha DESC
      `,
      [desde, hasta],
    );

    const [totales] = await this.dataSource.query<
      { totalIngresos: string; totalEgresos: string }[]
    >(
      `
      SELECT
        COALESCE(SUM(CASE WHEN tipo = 'INGRESO' THEN monto ELSE 0 END), 0) AS totalIngresos,
        COALESCE(SUM(CASE WHEN tipo = 'EGRESO'  THEN monto ELSE 0 END), 0) AS totalEgresos
      FROM movimientos_caja
      WHERE fecha BETWEEN ? AND ?
      `,
      [desde, hasta],
    );

    return {
      totalIngresos: totales?.totalIngresos ?? '0.00',
      totalEgresos: totales?.totalEgresos ?? '0.00',
      movimientos,
    };
  }
}
