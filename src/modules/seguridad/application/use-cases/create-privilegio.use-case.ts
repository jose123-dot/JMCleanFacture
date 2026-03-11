import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { CreatePrivilegioDto } from '../dtos/create-privilegio.dto';
import { IRolRepository, ROL_REPOSITORY } from '../../domain/ports/rol.repository.port';
import { Privilegio } from '../../domain/entities/privilegio.entity';

@Injectable()
export class CreatePrivilegioUseCase {
  constructor(
    @Inject(ROL_REPOSITORY)
    private readonly rolRepo: IRolRepository,
  ) {}

  async execute(dto: CreatePrivilegioDto): Promise<Privilegio> {
    const existing = await this.rolRepo.findPrivilegioByNombre(dto.nombre);
    if (existing) {
      throw new ConflictException(`El privilegio "${dto.nombre}" ya existe`);
    }

    return this.rolRepo.savePrivilegio(
      Privilegio.create({
        id: 0,
        codigo: dto.codigo,
        nombre: dto.nombre,
        descripcion: dto.descripcion ?? null,
      }),
    );
  }
}
