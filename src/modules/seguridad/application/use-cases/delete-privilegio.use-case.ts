import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IRolRepository, ROL_REPOSITORY } from '../../domain/ports/rol.repository.port';

@Injectable()
export class DeletePrivilegioUseCase {
  constructor(
    @Inject(ROL_REPOSITORY)
    private readonly rolRepo: IRolRepository,
  ) {}

  async execute(id: number): Promise<{ message: string }> {
    const privilegio = await this.rolRepo.findPrivilegioById(id);
    if (!privilegio) {
      throw new NotFoundException(`Privilegio con id ${id} no encontrado`);
    }

    await this.rolRepo.deletePrivilegio(id);
    return { message: `Privilegio "${privilegio.nombre}" eliminado correctamente` };
  }
}
