import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RegistrarMovimientoCajaDto } from '../dtos/registrar-movimiento-caja.dto';
import { ICajaRepository, CAJA_REPOSITORY } from '../../domain/ports/caja.repository.port';
import {
  IMovimientoCajaRepository,
  MOVIMIENTO_CAJA_REPOSITORY,
} from '../../domain/ports/movimiento-caja.repository.port';
import { MovimientoCaja } from '../../domain/entities/movimiento-caja.entity';
import { Money } from '@shared/domain/value-objects/money.value-object';

@Injectable()
export class RegistrarMovimientoUseCase {
  constructor(
    @Inject(CAJA_REPOSITORY)
    private readonly cajaRepo: ICajaRepository,
    @Inject(MOVIMIENTO_CAJA_REPOSITORY)
    private readonly movimientoRepo: IMovimientoCajaRepository,
  ) {}

  async execute(
    cajaId: number,
    dto: RegistrarMovimientoCajaDto,
    usuarioId: number,
  ): Promise<MovimientoCaja> {
    const caja = await this.cajaRepo.findById(cajaId);
    if (!caja) throw new NotFoundException(`Caja con id ${cajaId} no encontrada`);
    if (!caja.isAbierta()) {
      throw new BadRequestException('No se pueden registrar movimientos en una caja cerrada');
    }

    const movimiento = MovimientoCaja.create({
      id: 0,
      cajaId,
      tipo: dto.tipo,
      monto: Money.of(dto.monto),
      concepto: dto.concepto,
      fecha: new Date(),
      usuarioId,
    });

    return this.movimientoRepo.save(movimiento);
  }
}
