import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { INominaRepository, NOMINA_REPOSITORY } from '../../domain/ports/nomina.repository.port';
import { IEmpleadoRepository, EMPLEADO_REPOSITORY } from '../../domain/ports/empleado.repository.port';
import { Money } from '@shared/domain/value-objects/money.value-object';

export interface ConceptoResumen {
  conceptoId: number;
  nombre: string;
  tipo: 'Ingreso' | 'Deduccion';
  monto: string;
}

export interface EmpleadoResumen {
  empleadoId: number;
  nombreCompleto: string;
  conceptos: ConceptoResumen[];
  totalIngresos: string;
  totalDeducciones: string;
  totalNeto: string;
}

export interface ReporteNomina {
  nominaId: number;
  periodo: string;
  fechaProceso: Date;
  totalBruto: string;
  totalNeto: string;
  cantidadEmpleados: number;
  empleados: EmpleadoResumen[];
}

@Injectable()
export class GetReporteNominaUseCase {
  constructor(
    @Inject(NOMINA_REPOSITORY)    private readonly nominaRepo: INominaRepository,
    @Inject(EMPLEADO_REPOSITORY)  private readonly empleadoRepo: IEmpleadoRepository,
  ) {}

  async execute(nominaId: number): Promise<ReporteNomina> {
    const nomina = await this.nominaRepo.findById(nominaId);
    if (!nomina) throw new NotFoundException(`Nómina con id ${nominaId} no encontrada`);

    // Group detalles by empleado
    const byEmpleado = new Map<number, typeof nomina.detalles[0][]>();
    for (const d of nomina.detalles) {
      const list = byEmpleado.get(d.empleadoId) ?? [];
      list.push(d);
      byEmpleado.set(d.empleadoId, list);
    }

    // Load employee names in parallel
    const empleadoIds = [...byEmpleado.keys()];
    const empleadosMap = new Map(
      (await Promise.all(empleadoIds.map((id) => this.empleadoRepo.findById(id))))
        .filter(Boolean)
        .map((e) => [e!.id, e!]),
    );

    const empleados: EmpleadoResumen[] = [];

    for (const [empleadoId, conceptos] of byEmpleado) {
      const empleado = empleadosMap.get(empleadoId);
      const nombreCompleto = empleado?.nombreCompleto ?? `Empleado #${empleadoId}`;

      let ingresos = Money.zero();
      let deducciones = Money.zero();

      for (const c of conceptos) {
        if (c.tipo === 'Ingreso') ingresos = ingresos.add(c.montoAplicado);
        else deducciones = deducciones.add(c.montoAplicado);
      }

      empleados.push({
        empleadoId,
        nombreCompleto,
        conceptos: conceptos.map((c) => ({
          conceptoId: c.conceptoId,
          nombre: c.nombreConcepto,
          tipo: c.tipo,
          monto: c.montoAplicado.toString(),
        })),
        totalIngresos: ingresos.toString(),
        totalDeducciones: deducciones.toString(),
        totalNeto: ingresos.subtract(deducciones).toString(),
      });
    }

    // Sort by nombre for consistent output
    empleados.sort((a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto));

    return {
      nominaId: nomina.id,
      periodo: nomina.periodo,
      fechaProceso: nomina.fechaProceso,
      totalBruto: nomina.totalBruto.toString(),
      totalNeto: nomina.totalNeto.toString(),
      cantidadEmpleados: empleados.length,
      empleados,
    };
  }
}
