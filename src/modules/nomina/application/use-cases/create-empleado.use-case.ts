import {
  Inject, Injectable, ConflictException, NotFoundException,
} from '@nestjs/common';
import { CreateEmpleadoDto } from '../dtos/empleado.dto';
import { Empleado } from '../../domain/entities/empleado.entity';
import { IEmpleadoRepository, EMPLEADO_REPOSITORY } from '../../domain/ports/empleado.repository.port';
import { ICargoRepository, CARGO_REPOSITORY } from '../../domain/ports/cargo.repository.port';
import { IDepartamentoRepository, DEPARTAMENTO_REPOSITORY } from '../../domain/ports/departamento.repository.port';
import { Money } from '@shared/domain/value-objects/money.value-object';

@Injectable()
export class CreateEmpleadoUseCase {
  constructor(
    @Inject(EMPLEADO_REPOSITORY) private readonly empleadoRepo: IEmpleadoRepository,
    @Inject(CARGO_REPOSITORY) private readonly cargoRepo: ICargoRepository,
    @Inject(DEPARTAMENTO_REPOSITORY) private readonly depRepo: IDepartamentoRepository,
  ) {}

  async execute(dto: CreateEmpleadoDto): Promise<Empleado> {
    const cedula = dto.cedula.replace(/-/g, '');

    if (await this.empleadoRepo.existsByCedula(cedula)) {
      throw new ConflictException(`Ya existe un empleado con la cédula "${dto.cedula}"`);
    }

    const cargo = await this.cargoRepo.findById(dto.cargoId);
    if (!cargo) throw new NotFoundException(`Cargo con id ${dto.cargoId} no encontrado`);

    if (dto.departamentoId) {
      const dep = await this.depRepo.findById(dto.departamentoId);
      if (!dep) throw new NotFoundException(`Departamento con id ${dto.departamentoId} no encontrado`);
    }

    const empleado = Empleado.create({
      id: 0,
      nombre: dto.nombre,
      apellido: dto.apellido,
      cedula,
      fechaIngreso: new Date(dto.fechaIngreso),
      departamentoId: dto.departamentoId ?? null,
      departamentoNombre: null,
      cargoId: dto.cargoId,
      cargoNombre: cargo.nombreCargo,
      salarioBase: cargo.salarioBase,
      estado: 'Activo',
    });

    return this.empleadoRepo.save(empleado);
  }
}
