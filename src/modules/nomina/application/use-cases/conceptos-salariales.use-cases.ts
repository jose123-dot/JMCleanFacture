import {
  Inject, Injectable, ConflictException, NotFoundException,
} from '@nestjs/common';
import { CreateConceptoSalarialDto, UpdateConceptoSalarialDto } from '../dtos/concepto-salarial.dto';
import { ConceptoSalarial } from '../../domain/entities/concepto-salarial.entity';
import {
  IConceptoSalarialRepository,
  CONCEPTO_SALARIAL_REPOSITORY,
} from '../../domain/ports/concepto-salarial.repository.port';
import { Money } from '@shared/domain/value-objects/money.value-object';

@Injectable()
export class CreateConceptoSalarialUseCase {
  constructor(
    @Inject(CONCEPTO_SALARIAL_REPOSITORY)
    private readonly repo: IConceptoSalarialRepository,
  ) {}

  async execute(dto: CreateConceptoSalarialDto): Promise<ConceptoSalarial> {
    if (await this.repo.existsByNombre(dto.nombre)) {
      throw new ConflictException(`Ya existe un concepto con el nombre "${dto.nombre}"`);
    }
    return this.repo.save(
      ConceptoSalarial.create({
        id: 0,
        nombre: dto.nombre,
        tipo: dto.tipo,
        montoFijo: Money.of(dto.montoFijo ?? 0),
        porcentaje: dto.porcentaje ?? 0,
      }),
    );
  }
}

@Injectable()
export class UpdateConceptoSalarialUseCase {
  constructor(
    @Inject(CONCEPTO_SALARIAL_REPOSITORY)
    private readonly repo: IConceptoSalarialRepository,
  ) {}

  async execute(id: number, dto: UpdateConceptoSalarialDto): Promise<ConceptoSalarial> {
    const concepto = await this.repo.findById(id);
    if (!concepto) throw new NotFoundException(`Concepto con id ${id} no encontrado`);

    if (dto.nombre && dto.nombre !== concepto.nombre) {
      if (await this.repo.existsByNombre(dto.nombre, id)) {
        throw new ConflictException(`Ya existe otro concepto con el nombre "${dto.nombre}"`);
      }
    }

    return this.repo.save(
      concepto.withUpdatedData({
        nombre: dto.nombre,
        tipo: dto.tipo,
        montoFijo: dto.montoFijo !== undefined ? Money.of(dto.montoFijo) : undefined,
        porcentaje: dto.porcentaje,
      }),
    );
  }
}
