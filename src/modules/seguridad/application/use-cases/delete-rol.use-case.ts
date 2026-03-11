import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IRolRepository, ROL_REPOSITORY } from '../../domain/ports/rol.repository.port';

@Injectable()
export class DeleteRolUseCase {
  constructor(
    @Inject(ROL_REPOSITORY)
    private readonly rolRepo: IRolRepository,
  ) {}

  async execute(id: number): Promise<{ message: string }> {
    const rol = await this.rolRepo.findById(id);
    if (!rol) {
      throw new NotFoundException(`Rol con id ${id} no encontrado`);
    }

    await this.rolRepo.delete(id);
    return { message: `Rol "${rol.nombreRol}" eliminado correctamente` };
  }
}
