import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';

// ORM entities
import { UsuarioOrmEntity } from './infrastructure/persistence/orm-entities/usuario.orm-entity';
import { RolOrmEntity } from './infrastructure/persistence/orm-entities/rol.orm-entity';
import { PrivilegioOrmEntity } from './infrastructure/persistence/orm-entities/privilegio.orm-entity';

// Infrastructure implementations
import { JwtStrategy } from './infrastructure/strategies/jwt.strategy';
import { BcryptPasswordService } from './infrastructure/services/bcrypt-password.service';
import { UsuarioRepository } from './infrastructure/persistence/repositories/usuario.repository';
import { RolRepository } from './infrastructure/persistence/repositories/rol.repository';
import { AuthController } from './infrastructure/controllers/auth.controller';
import { RolesController } from './infrastructure/controllers/roles.controller';
import { PermissionsGuard } from './infrastructure/guards/permissions.guard';

// Ports (DI tokens)
import { USUARIO_REPOSITORY } from './domain/ports/usuario.repository.port';
import { PASSWORD_HASHER } from './domain/ports/password-hasher.port';
import { ROL_REPOSITORY } from './domain/ports/rol.repository.port';

// Use cases
import { LoginUseCase } from './application/use-cases/login.use-case';
import { RegisterUseCase } from './application/use-cases/register.use-case';
import { CreateRolUseCase } from './application/use-cases/create-rol.use-case';
import { UpdateRolUseCase } from './application/use-cases/update-rol.use-case';
import { DeleteRolUseCase } from './application/use-cases/delete-rol.use-case';
import { AssignRolUseCase } from './application/use-cases/assign-rol.use-case';
import { CreatePrivilegioUseCase } from './application/use-cases/create-privilegio.use-case';
import { UpdatePrivilegioUseCase } from './application/use-cases/update-privilegio.use-case';
import { DeletePrivilegioUseCase } from './application/use-cases/delete-privilegio.use-case';

@Module({
  imports: [
    TypeOrmModule.forFeature([UsuarioOrmEntity, RolOrmEntity, PrivilegioOrmEntity]),
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: config.get<string>('JWT_EXPIRES_IN', '8h') },
      }),
    }),
  ],
  providers: [
    JwtStrategy,
    { provide: USUARIO_REPOSITORY, useClass: UsuarioRepository },
    { provide: PASSWORD_HASHER, useClass: BcryptPasswordService },
    { provide: ROL_REPOSITORY, useClass: RolRepository },
    LoginUseCase,
    RegisterUseCase,
    CreateRolUseCase,
    UpdateRolUseCase,
    DeleteRolUseCase,
    AssignRolUseCase,
    CreatePrivilegioUseCase,
    UpdatePrivilegioUseCase,
    DeletePrivilegioUseCase,
    PermissionsGuard,
  ],
  controllers: [AuthController, RolesController],
  exports: [JwtModule, ROL_REPOSITORY, PermissionsGuard],
})
export class SeguridadModule {}
