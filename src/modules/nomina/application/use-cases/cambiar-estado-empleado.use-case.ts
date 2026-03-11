import {
  Inject, Injectable, NotFoundException, BadRequestException, ConflictException,
} from '@nestjs/common';
import { CambiarEstadoEmpleadoDto } from '../dtos/empleado.dto';
import { Empleado } from '../../domain/entities/empleado.entity';
import { IEmpleadoRepository, EMPLEADO_REPOSITORY } from '../../domain/ports/empleado.repository.port';

@Injectable()
export class CambiarEstadoEmpleadoUseCase {
  constructor(
    @Inject(EMPLEADO_REPOSITORY)
    private readonly empleadoRepo: IEmpleadoRepository,
  ) {}

  async execute(id: number, dto: CambiarEstadoEmpleadoDto): Promise<Empleado> {
    const empleado = await this.empleadoRepo.findById(id);
    if (!empleado) throw new NotFoundException(`Empleado con id ${id} no encontrado`);

    try {
      const actualizado = dto.estado === 'Inactivo'
        ? empleado.darDeBaja()
        : empleado.reactivar();

      return this.empleadoRepo.save(actualizado);
    } catch (e: any) {
      throw new BadRequestException(e.message);
    }
  }
}

@Injectable()
export class DeleteEmpleadoUseCase {
  constructor(
    @Inject(EMPLEADO_REPOSITORY)
    private readonly empleadoRepo: IEmpleadoRepository,
  ) {}

  async execute(id: number): Promise<void> {
    const empleado = await this.empleadoRepo.findById(id);
    if (!empleado) throw new NotFoundException(`Empleado con id ${id} no encontrado`);

    const tieneNominas = await this.empleadoRepo.hasNominas(id);
    if (tieneNominas) {
      throw new ConflictException(
        `No se puede eliminar a "${empleado.nombreCompleto}": tiene nóminas registradas. Use "Dar de baja" en su lugar.`,
      );
    }

    await this.empleadoRepo.delete(id);
  }
}
