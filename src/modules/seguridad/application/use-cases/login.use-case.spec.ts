import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { LoginUseCase } from './login.use-case';
import { IUsuarioRepository } from '../../domain/ports/usuario.repository.port';
import { IPasswordHasher } from '../../domain/ports/password-hasher.port';
import { Usuario } from '../../domain/entities/usuario.entity';

const makeUsuario = (overrides: Partial<ReturnType<typeof makeRaw>> = {}) => {
  const raw = makeRaw(overrides);
  return Usuario.create(raw);
};
const makeRaw = (o: any = {}) => ({
  id: 1,
  username: 'admin',
  passwordHash: '$2a$hash',
  email: 'admin@test.com',
  estado: true,
  fechaCreacion: new Date(),
  ...o,
});

describe('LoginUseCase', () => {
  let useCase: LoginUseCase;
  let usuarioRepo: jest.Mocked<IUsuarioRepository>;
  let passwordHasher: jest.Mocked<IPasswordHasher>;
  let jwtService: jest.Mocked<JwtService>;
  let config: jest.Mocked<ConfigService>;

  beforeEach(() => {
    usuarioRepo = {
      findAll: jest.fn(),
      findByUsername: jest.fn(),
      findByEmail: jest.fn(),
      findById: jest.fn(),
      save: jest.fn(),
      existsByUsername: jest.fn(),
    };
    passwordHasher = {
      hash: jest.fn(),
      compare: jest.fn(),
    };
    jwtService = { sign: jest.fn().mockReturnValue('token.jwt') } as any;
    config = { get: jest.fn().mockReturnValue('8h') } as any;

    useCase = new LoginUseCase(usuarioRepo, passwordHasher, jwtService, config);
  });

  it('returns accessToken on valid credentials', async () => {
    usuarioRepo.findByUsername.mockResolvedValue(makeUsuario());
    passwordHasher.compare.mockResolvedValue(true);

    const result = await useCase.execute({ username: 'admin', password: 'secret' });

    expect(result.accessToken).toBe('token.jwt');
    expect(result.user.username).toBe('admin');
  });

  it('throws UnauthorizedException when user not found', async () => {
    usuarioRepo.findByUsername.mockResolvedValue(null);

    await expect(
      useCase.execute({ username: 'ghost', password: 'any' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('throws UnauthorizedException when account is disabled', async () => {
    usuarioRepo.findByUsername.mockResolvedValue(makeUsuario({ estado: false }));
    passwordHasher.compare.mockResolvedValue(true);

    await expect(
      useCase.execute({ username: 'admin', password: 'secret' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('throws UnauthorizedException when password is wrong', async () => {
    usuarioRepo.findByUsername.mockResolvedValue(makeUsuario());
    passwordHasher.compare.mockResolvedValue(false);

    await expect(
      useCase.execute({ username: 'admin', password: 'wrong' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
