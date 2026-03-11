import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { AbrirCajaDto } from '../dtos/abrir-caja.dto';
import { ICajaRepository, CAJA_REPOSITORY } from '../../domain/ports/caja.repository.port';
import { Caja } from '../../domain/entities/caja.entity';
import { Money } from '@shared/domain/value-objects/money.value-object';

@Injectable()
export class AbrirCajaUseCase {
  constructor(
    @Inject(CAJA_REPOSITORY)
    private readonly cajaRepo: ICajaRepository,
  ) {}

  async execute(dto: AbrirCajaDto, usuarioId: number): Promise<Caja> {
    const cajaAbierta = await this.cajaRepo.findCajaAbierta();
    if (cajaAbierta) {
      throw new BadRequestException(
        `Ya existe una caja abierta (id: ${cajaAbierta.id}). Ciérrela antes de abrir una nueva.`,
      );
    }

    const caja = Caja.abrir(Money.of(dto.montoApertura), usuarioId);
    return this.cajaRepo.save(caja);
  }
}
