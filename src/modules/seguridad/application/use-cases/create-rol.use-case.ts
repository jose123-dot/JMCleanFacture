import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { CreateRolDto } from '../dtos/create-rol.dto';
import { IRolRepository, ROL_REPOSITORY } from '../../domain/ports/rol.repository.port';
import { Rol } from '../../domain/entities/rol.entity';

@Injectable()
export class CreateRolUseCase {
  constructor(
    @Inject(ROL_REPOSITORY)
    private readonly rolRepo: IRolRepository,
  ) {}

  async execute(dto: CreateRolDto): Promise<Rol> {
    const existing = await this.rolRepo.findByNombre(dto.nombreRol);
    if (existing) {
      throw new ConflictException(`El rol "${dto.nombreRol}" ya existe`);
    }

    const rol = Rol.create({
      id: 0,
      nombreRol: dto.nombreRol,
      descripcion: dto.descripcion ?? null,
      privilegios: [],
    });

    const saved = await this.rolRepo.save(rol);

    if (dto.privilegioIds?.length) {
      for (const privId of dto.privilegioIds) {
        await this.rolRepo.addPrivilegio(saved.id, privId);
      }
      return this.rolRepo.findById(saved.id).then((r) => r!);
    }

    return saved;
  }
}
