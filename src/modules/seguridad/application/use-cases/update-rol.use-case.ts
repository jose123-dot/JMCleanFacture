import { Inject, Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { UpdateRolDto } from '../dtos/update-rol.dto';
import { IRolRepository, ROL_REPOSITORY } from '../../domain/ports/rol.repository.port';
import { Rol } from '../../domain/entities/rol.entity';

@Injectable()
export class UpdateRolUseCase {
  constructor(
    @Inject(ROL_REPOSITORY)
    private readonly rolRepo: IRolRepository,
  ) {}

  async execute(id: number, dto: UpdateRolDto): Promise<Rol> {
    const rol = await this.rolRepo.findById(id);
    if (!rol) {
      throw new NotFoundException(`Rol con id ${id} no encontrado`);
    }

    if (dto.nombreRol && dto.nombreRol !== rol.nombreRol) {
      const existing = await this.rolRepo.findByNombre(dto.nombreRol);
      if (existing) {
        throw new ConflictException(`Ya existe un rol con el nombre "${dto.nombreRol}"`);
      }
    }

    return this.rolRepo.update(id, {
      nombreRol: dto.nombreRol,
      descripcion: dto.descripcion,
    });
  }
}
