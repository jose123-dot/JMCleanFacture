import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { LoginDto, LoginResponseDto } from '../dtos/login.dto';
import { IUsuarioRepository, USUARIO_REPOSITORY } from '../../domain/ports/usuario.repository.port';
import { IPasswordHasher, PASSWORD_HASHER } from '../../domain/ports/password-hasher.port';
import { JwtPayload } from '../../infrastructure/strategies/jwt.strategy';

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async execute(dto: LoginDto): Promise<LoginResponseDto> {
    const usuario = await this.usuarioRepo.findByUsername(dto.username);

    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (!usuario.isActive()) {
      throw new UnauthorizedException('La cuenta está deshabilitada');
    }

    const passwordValid = await this.passwordHasher.compare(
      dto.password,
      usuario.passwordHash,
    );

    if (!passwordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const payload: JwtPayload = {
      sub: usuario.id,
      username: usuario.username,
    };

    const expiresIn = this.config.get<string>('JWT_EXPIRES_IN', '8h');

    return {
      accessToken: this.jwtService.sign(payload),
      expiresIn,
      user: {
        id: usuario.id,
        username: usuario.username,
        email: usuario.email,
      },
    };
  }
}
