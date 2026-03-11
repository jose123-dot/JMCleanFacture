import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { AssignRolDto } from '../dtos/assign-rol.dto';
import { IUsuarioRepository, USUARIO_REPOSITORY } from '../../domain/ports/usuario.repository.port';
import { IRolRepository, ROL_REPOSITORY } from '../../domain/ports/rol.repository.port';
import { Usuario } from '../../domain/entities/usuario.entity';

@Injectable()
export class AssignRolUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
    @Inject(ROL_REPOSITORY)
    private readonly rolRepo: IRolRepository,
  ) {}

  async execute(
    usuarioId: number,
    dto: AssignRolDto,
  ): Promise<{ message: string }> {
    const usuario = await this.usuarioRepo.findById(usuarioId);
    if (!usuario) throw new NotFoundException('Usuario no encontrado');

    const rol = await this.rolRepo.findById(dto.rolId);
    if (!rol) throw new NotFoundException('Rol no encontrado');

    const updated = Usuario.create({
      id: usuario.id,
      username: usuario.username,
      passwordHash: usuario.passwordHash,
      email: usuario.email,
      estado: usuario.estado,
      fechaCreacion: usuario.fechaCreacion,
      rolId: dto.rolId,
    });

    await this.usuarioRepo.save(updated);
    return {
      message: `Rol "${rol.nombreRol}" asignado al usuario "${usuario.username}"`,
    };
  }
}
