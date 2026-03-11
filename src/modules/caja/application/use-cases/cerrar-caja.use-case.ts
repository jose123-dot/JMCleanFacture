import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CerrarCajaDto } from '../dtos/cerrar-caja.dto';
import { ICajaRepository, CAJA_REPOSITORY } from '../../domain/ports/caja.repository.port';
import {
  IMovimientoCajaRepository,
  MOVIMIENTO_CAJA_REPOSITORY,
} from '../../domain/ports/movimiento-caja.repository.port';
import { Caja } from '../../domain/entities/caja.entity';
import { Money } from '@shared/domain/value-objects/money.value-object';

export interface CuadreResult {
  caja: Caja;
  montoEsperado: string;
  montoCuadreFisico: string;
  diferencia: string;
  cuadreOk: boolean;
}

@Injectable()
export class CerrarCajaUseCase {
  constructor(
    @Inject(CAJA_REPOSITORY)
    private readonly cajaRepo: ICajaRepository,
    @Inject(MOVIMIENTO_CAJA_REPOSITORY)
    private readonly movimientoRepo: IMovimientoCajaRepository,
  ) {}

  async execute(
    cajaId: number,
    dto: CerrarCajaDto,
    usuarioId: number,
  ): Promise<CuadreResult> {
    const caja = await this.cajaRepo.findById(cajaId);
    if (!caja) throw new NotFoundException(`Caja con id ${cajaId} no encontrada`);

    // Calcular montos a partir de movimientos registrados
    const [totalIngresos, totalEgresos] = await Promise.all([
      this.movimientoRepo.sumarPorTipo(cajaId, 'INGRESO'),
      this.movimientoRepo.sumarPorTipo(cajaId, 'EGRESO'),
    ]);

    // montoEsperado = apertura + ingresos − egresos
    const montoEsperado = caja.montoApertura
      .add(totalIngresos)
      .subtract(totalEgresos);

    const montoFisico = Money.of(dto.montoCuadreFisico);

    const cajaActualizada = caja.cerrar(
      montoFisico,
      montoEsperado,
      usuarioId,
      dto.observaciones,
    );

    const saved = await this.cajaRepo.save(cajaActualizada);

    return {
      caja: saved,
      montoEsperado: montoEsperado.toString(),
      montoCuadreFisico: montoFisico.toString(),
      diferencia: saved.diferencia!.toString(),
      cuadreOk: saved.diferencia!.equals(Money.zero()),
    };
  }
}
