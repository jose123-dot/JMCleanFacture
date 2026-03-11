import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';

export interface EmpleadoNominaRow {
  empleadoId: number;
  nombreCompleto: string;
  cargo: string;
  departamento: string;
  totalIngresos: string;
  totalDeducciones: string;
  salarioNeto: string;
}

export interface ResumenNomina {
  nominaId: number;
  periodo: string;
  fechaProceso: Date;
  totalBruto: string;
  totalNeto: string;
  empleados: EmpleadoNominaRow[];
}

@Injectable()
export class ResumenNominaUseCase {
  constructor(private readonly dataSource: DataSource) {}

  async execute(nominaId: number): Promise<ResumenNomina> {
    const [nomina] = await this.dataSource.query<
      { id: number; periodo: string; fechaProceso: Date; totalBruto: string; totalNeto: string }[]
    >(
      `SELECT id, periodo, fecha_proceso AS fechaProceso, total_bruto AS totalBruto, total_neto AS totalNeto
       FROM nominas WHERE id = ?`,
      [nominaId],
    );

    if (!nomina) {
      throw new NotFoundException(`Nómina con id ${nominaId} no encontrada`);
    }

    const empleados = await this.dataSource.query<EmpleadoNominaRow[]>(
      `
      SELECT
        e.id                                                        AS empleadoId,
        e.nombre_completo                                           AS nombreCompleto,
        ca.nombre                                                   AS cargo,
        d.nombre                                                    AS departamento,
        COALESCE(SUM(CASE WHEN nd.tipo = 'Ingreso'    THEN nd.monto_aplicado ELSE 0 END), 0) AS totalIngresos,
        COALESCE(SUM(CASE WHEN nd.tipo = 'Deduccion'  THEN nd.monto_aplicado ELSE 0 END), 0) AS totalDeducciones,
        COALESCE(
          SUM(CASE WHEN nd.tipo = 'Ingreso'   THEN nd.monto_aplicado ELSE 0 END) -
          SUM(CASE WHEN nd.tipo = 'Deduccion' THEN nd.monto_aplicado ELSE 0 END),
          0
        )                                                           AS salarioNeto
      FROM nomina_detalle nd
      INNER JOIN empleados   e  ON e.id  = nd.empleado_id
      INNER JOIN cargos      ca ON ca.id = e.cargo_id
      INNER JOIN departamentos d ON d.id = e.departamento_id
      WHERE nd.nomina_id = ?
      GROUP BY e.id, e.nombre_completo, ca.nombre, d.nombre
      ORDER BY e.nombre_completo ASC
      `,
      [nominaId],
    );

    return {
      nominaId: nomina.id,
      periodo: nomina.periodo,
      fechaProceso: nomina.fechaProceso,
      totalBruto: nomina.totalBruto,
      totalNeto: nomina.totalNeto,
      empleados,
    };
  }
}
