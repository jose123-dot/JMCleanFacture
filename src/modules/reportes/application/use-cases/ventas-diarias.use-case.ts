import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

export interface VentaDiariaRow {
  dia: string;
  totalFacturas: number;
  totalMonto: string;
  totalItbis: string;
}

@Injectable()
export class VentasDiariasUseCase {
  constructor(private readonly dataSource: DataSource) {}

  async execute(desde: Date, hasta: Date): Promise<VentaDiariaRow[]> {
    const rows = await this.dataSource.query<VentaDiariaRow[]>(
      `
      SELECT
        DATE(fecha)                          AS dia,
        COUNT(*)                             AS totalFacturas,
        COALESCE(SUM(total_factura), 0)      AS totalMonto,
        COALESCE(SUM(total_itbis),   0)      AS totalItbis
      FROM facturas
      WHERE fecha BETWEEN ? AND ?
      GROUP BY DATE(fecha)
      ORDER BY dia ASC
      `,
      [desde, hasta],
    );
    return rows;
  }
}
