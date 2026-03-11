import {
  Inject, Injectable, ConflictException, NotFoundException,
} from '@nestjs/common';
import { UpdateEmpleadoDto } from '../dtos/empleado.dto';
import { Empleado } from '../../domain/entities/empleado.entity';
import { IEmpleadoRepository, EMPLEADO_REPOSITORY } from '../../domain/ports/empleado.repository.port';
import { ICargoRepository, CARGO_REPOSITORY } from '../../domain/ports/cargo.repository.port';
import { IDepartamentoRepository, DEPARTAMENTO_REPOSITORY } from '../../domain/ports/departamento.repository.port';
import { Money } from '@shared/domain/value-objects/money.value-object';

@Injectable()
export class UpdateEmpleadoUseCase {
  constructor(
    @Inject(EMPLEADO_REPOSITORY) private readonly empleadoRepo: IEmpleadoRepository,
    @Inject(CARGO_REPOSITORY) private readonly cargoRepo: ICargoRepository,
    @Inject(DEPARTAMENTO_REPOSITORY) private readonly depRepo: IDepartamentoRepository,
  ) {}

  async execute(id: number, dto: UpdateEmpleadoDto): Promise<Empleado> {
    const empleado = await this.empleadoRepo.findById(id);
    if (!empleado) throw new NotFoundException(`Empleado con id ${id} no encontrado`);

    if (dto.cedula) {
      const cedula = dto.cedula.replace(/-/g, '');
      if (cedula !== empleado.cedula && await this.empleadoRepo.existsByCedula(cedula, id)) {
        throw new ConflictException(`Ya existe otro empleado con la cédula "${dto.cedula}"`);
      }
    }

    let salarioBase: Money | undefined;
    if (dto.cargoId && dto.cargoId !== empleado.cargoId) {
      const cargo = await this.cargoRepo.findById(dto.cargoId);
      if (!cargo) throw new NotFoundException(`Cargo con id ${dto.cargoId} no encontrado`);
      salarioBase = cargo.salarioBase;
    }

    if (dto.departamentoId && dto.departamentoId !== empleado.departamentoId) {
      const dep = await this.depRepo.findById(dto.departamentoId);
      if (!dep) throw new NotFoundException(`Departamento con id ${dto.departamentoId} no encontrado`);
    }

    const actualizado = empleado.withUpdatedData({
      nombre: dto.nombre,
      apellido: dto.apellido,
      cedula: dto.cedula ? dto.cedula.replace(/-/g, '') : undefined,
      fechaIngreso: dto.fechaIngreso ? new Date(dto.fechaIngreso) : undefined,
      departamentoId: dto.departamentoId,
      cargoId: dto.cargoId,
      salarioBase,
    });

    return this.empleadoRepo.save(actualizado);
  }
}
