import { Inject, Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { UpdatePrivilegioDto } from '../dtos/update-privilegio.dto';
import { IRolRepository, ROL_REPOSITORY } from '../../domain/ports/rol.repository.port';
import { Privilegio } from '../../domain/entities/privilegio.entity';

@Injectable()
export class UpdatePrivilegioUseCase {
  constructor(
    @Inject(ROL_REPOSITORY)
    private readonly rolRepo: IRolRepository,
  ) {}

  async execute(id: number, dto: UpdatePrivilegioDto): Promise<Privilegio> {
    const privilegio = await this.rolRepo.findPrivilegioById(id);
    if (!privilegio) {
      throw new NotFoundException(`Privilegio con id ${id} no encontrado`);
    }

    if (dto.nombre && dto.nombre !== privilegio.nombre) {
      const existing = await this.rolRepo.findPrivilegioByNombre(dto.nombre);
      if (existing) {
        throw new ConflictException(`Ya existe un privilegio con el nombre "${dto.nombre}"`);
      }
    }

    return this.rolRepo.updatePrivilegio(id, {
      codigo: dto.codigo,
      nombre: dto.nombre,
      descripcion: dto.descripcion,
    });
  }
}
