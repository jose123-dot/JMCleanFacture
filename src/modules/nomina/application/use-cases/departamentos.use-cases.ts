import {
  Inject, Injectable, ConflictException, NotFoundException,
} from '@nestjs/common';
import { CreateDepartamentoDto, UpdateDepartamentoDto } from '../dtos/departamento.dto';
import { Departamento } from '../../domain/entities/departamento.entity';
import { IDepartamentoRepository, DEPARTAMENTO_REPOSITORY } from '../../domain/ports/departamento.repository.port';

@Injectable()
export class CreateDepartamentoUseCase {
  constructor(
    @Inject(DEPARTAMENTO_REPOSITORY)
    private readonly repo: IDepartamentoRepository,
  ) {}

  async execute(dto: CreateDepartamentoDto): Promise<Departamento> {
    if (await this.repo.existsByNombre(dto.nombre)) {
      throw new ConflictException(`Ya existe un departamento con el nombre "${dto.nombre}"`);
    }
    return this.repo.save(Departamento.create(0, dto.nombre));
  }
}

@Injectable()
export class UpdateDepartamentoUseCase {
  constructor(
    @Inject(DEPARTAMENTO_REPOSITORY)
    private readonly repo: IDepartamentoRepository,
  ) {}

  async execute(id: number, dto: UpdateDepartamentoDto): Promise<Departamento> {
    const dep = await this.repo.findById(id);
    if (!dep) throw new NotFoundException(`Departamento con id ${id} no encontrado`);

    if (await this.repo.existsByNombre(dto.nombre, id)) {
      throw new ConflictException(`Ya existe otro departamento con el nombre "${dto.nombre}"`);
    }
    return this.repo.save(dep.withUpdatedNombre(dto.nombre));
  }
}
