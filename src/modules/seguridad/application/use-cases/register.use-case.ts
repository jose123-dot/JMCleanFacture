import { Inject, Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { RegisterDto } from '../dtos/register.dto';
import { Usuario } from '../../domain/entities/usuario.entity';
import { IUsuarioRepository, USUARIO_REPOSITORY } from '../../domain/ports/usuario.repository.port';
import { IPasswordHasher, PASSWORD_HASHER } from '../../domain/ports/password-hasher.port';
import { IRolRepository, ROL_REPOSITORY } from '../../domain/ports/rol.repository.port';

export interface RegisterResponseDto {
  id: number;
  username: string;
  email: string | null;
  rolId: number | null;
}

@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    @Inject(ROL_REPOSITORY)
    private readonly rolRepo: IRolRepository,
  ) {}

  async execute(dto: RegisterDto): Promise<RegisterResponseDto> {
    const exists = await this.usuarioRepo.existsByUsername(dto.username);
    if (exists) {
      throw new ConflictException(`El username "${dto.username}" ya está en uso`);
    }

    if (dto.email) {
      const emailTaken = await this.usuarioRepo.findByEmail(dto.email);
      if (emailTaken) {
        throw new ConflictException(`El email "${dto.email}" ya está registrado`);
      }
    }

    if (dto.rolId !== undefined) {
      const rol = await this.rolRepo.findById(dto.rolId);
      if (!rol) {
        throw new NotFoundException(`Rol con id ${dto.rolId} no encontrado`);
      }
    }

    const passwordHash = await this.passwordHasher.hash(dto.password);

    const nuevoUsuario = Usuario.create({
      id: 0,
      username: dto.username,
      passwordHash,
      email: dto.email ?? null,
      estado: true,
      fechaCreacion: new Date(),
      rolId: dto.rolId ?? null,
    });

    const saved = await this.usuarioRepo.save(nuevoUsuario);

    return { id: saved.id, username: saved.username, email: saved.email, rolId: saved.rolId };
  }
}
