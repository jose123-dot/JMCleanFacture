import {
  Inject, Injectable, ConflictException, NotFoundException,
} from '@nestjs/common';
import { CreateCargoDto, UpdateCargoDto } from '../dtos/cargo.dto';
import { Cargo } from '../../domain/entities/cargo.entity';
import { ICargoRepository, CARGO_REPOSITORY } from '../../domain/ports/cargo.repository.port';
import { Money } from '@shared/domain/value-objects/money.value-object';

@Injectable()
export class CreateCargoUseCase {
  constructor(
    @Inject(CARGO_REPOSITORY)
    private readonly repo: ICargoRepository,
  ) {}

  async execute(dto: CreateCargoDto): Promise<Cargo> {
    if (await this.repo.existsByNombre(dto.nombreCargo)) {
      throw new ConflictException(`Ya existe un cargo con el nombre "${dto.nombreCargo}"`);
    }
    return this.repo.save(
      Cargo.create({ id: 0, nombreCargo: dto.nombreCargo, salarioBase: Money.of(dto.salarioBase) }),
    );
  }
}

@Injectable()
export class UpdateCargoUseCase {
  constructor(
    @Inject(CARGO_REPOSITORY)
    private readonly repo: ICargoRepository,
  ) {}

  async execute(id: number, dto: UpdateCargoDto): Promise<Cargo> {
    const cargo = await this.repo.findById(id);
    if (!cargo) throw new NotFoundException(`Cargo con id ${id} no encontrado`);

    if (dto.nombreCargo && dto.nombreCargo !== cargo.nombreCargo) {
      if (await this.repo.existsByNombre(dto.nombreCargo, id)) {
        throw new ConflictException(`Ya existe otro cargo con el nombre "${dto.nombreCargo}"`);
      }
    }

    return this.repo.save(
      cargo.withUpdatedData({
        nombreCargo: dto.nombreCargo,
        salarioBase: dto.salarioBase ? Money.of(dto.salarioBase) : undefined,
      }),
    );
  }
}
