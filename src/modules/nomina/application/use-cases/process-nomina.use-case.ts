import { Inject, Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { ProcessNominaDto } from '../dtos/process-nomina.dto';
import { Nomina } from '../../domain/entities/nomina.entity';
import { NominaDetalle } from '../../domain/entities/nomina-detalle.entity';
import { NominaRdDomainService } from '../../domain/services/nomina-rd.domain-service';
import { INominaRepository, NOMINA_REPOSITORY } from '../../domain/ports/nomina.repository.port';
import { IEmpleadoRepository, EMPLEADO_REPOSITORY } from '../../domain/ports/empleado.repository.port';
import { IConceptoSalarialRepository, CONCEPTO_SALARIAL_REPOSITORY } from '../../domain/ports/concepto-salarial.repository.port';
import { Empleado } from '../../domain/entities/empleado.entity';
import { ConceptoSalarial } from '../../domain/entities/concepto-salarial.entity';

@Injectable()
export class ProcessNominaUseCase {
  constructor(
    @Inject(NOMINA_REPOSITORY)      private readonly nominaRepo: INominaRepository,
    @Inject(EMPLEADO_REPOSITORY)    private readonly empleadoRepo: IEmpleadoRepository,
    @Inject(CONCEPTO_SALARIAL_REPOSITORY)
    private readonly conceptoRepo: IConceptoSalarialRepository,
  ) {}

  async execute(dto: ProcessNominaDto, usuarioId: number): Promise<Nomina> {
    // Guard: prevent duplicate period processing
    const periodoExiste = await this.nominaRepo.existsByPeriodo(dto.periodo);
    if (periodoExiste) {
      throw new ConflictException(
        `Ya existe una nómina procesada para el período "${dto.periodo}"`,
      );
    }

    const empleados = await this.resolveEmpleados(dto.empleadoIds);
    if (!empleados.length) {
      throw new BadRequestException('No hay empleados activos para procesar la nómina');
    }

    const conceptosExtras = dto.conceptoExtrasIds?.length
      ? await this.conceptoRepo.findByIds(dto.conceptoExtrasIds)
      : [];

    const detalles: NominaDetalle[] = [];

    for (const empleado of empleados) {
      // 1. Mandatory RD deductions (AFP, SFS, ISR, Salario)
      const obligatorios = NominaRdDomainService.calcularConceptos(empleado.id, empleado.salarioBase);
      obligatorios.forEach((c) => detalles.push(NominaDetalle.create(c)));

      // 2. Optional custom conceptos (bonuses, extra deductions)
      for (const concepto of conceptosExtras) {
        const monto = concepto.aplicar(empleado.salarioBase);
        detalles.push(
          NominaDetalle.create({
            empleadoId: empleado.id,
            conceptoId: concepto.id,
            nombreConcepto: concepto.nombre,
            tipo: concepto.tipo,
            montoAplicado: monto,
          }),
        );
      }
    }

    const nomina = Nomina.create({
      fechaProceso: new Date(),
      periodo: dto.periodo,
      usuarioId,
      detalles,
    });

    return this.nominaRepo.save(nomina);
  }

  private async resolveEmpleados(ids?: number[]): Promise<Empleado[]> {
    if (ids?.length) {
      const results = await Promise.all(ids.map((id) => this.empleadoRepo.findById(id)));
      return results.filter((e): e is Empleado => e !== null && e.isActivo());
    }
    return this.empleadoRepo.findActivos();
  }
}
