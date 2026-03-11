import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { IsArray, IsInt } from 'class-validator';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateRolUseCase } from '../../application/use-cases/create-rol.use-case';
import { UpdateRolUseCase } from '../../application/use-cases/update-rol.use-case';
import { DeleteRolUseCase } from '../../application/use-cases/delete-rol.use-case';
import { AssignRolUseCase } from '../../application/use-cases/assign-rol.use-case';
import { CreatePrivilegioUseCase } from '../../application/use-cases/create-privilegio.use-case';
import { UpdatePrivilegioUseCase } from '../../application/use-cases/update-privilegio.use-case';
import { DeletePrivilegioUseCase } from '../../application/use-cases/delete-privilegio.use-case';
import { CreateRolDto } from '../../application/dtos/create-rol.dto';
import { UpdateRolDto } from '../../application/dtos/update-rol.dto';
import { AssignRolDto } from '../../application/dtos/assign-rol.dto';
import { CreatePrivilegioDto } from '../../application/dtos/create-privilegio.dto';
import { UpdatePrivilegioDto } from '../../application/dtos/update-privilegio.dto';
import { IRolRepository, ROL_REPOSITORY } from '../../domain/ports/rol.repository.port';
import {
  IUsuarioRepository,
  USUARIO_REPOSITORY,
} from '../../domain/ports/usuario.repository.port';

class SetPrivilegiosDto {
  @IsArray()
  @IsInt({ each: true })
  privilegioIds: number[];
}

@ApiTags('Roles & Privilegios')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class RolesController {
  constructor(
    private readonly createRolUseCase: CreateRolUseCase,
    private readonly updateRolUseCase: UpdateRolUseCase,
    private readonly deleteRolUseCase: DeleteRolUseCase,
    private readonly assignRolUseCase: AssignRolUseCase,
    private readonly createPrivilegioUseCase: CreatePrivilegioUseCase,
    private readonly updatePrivilegioUseCase: UpdatePrivilegioUseCase,
    private readonly deletePrivilegioUseCase: DeletePrivilegioUseCase,
    @Inject(ROL_REPOSITORY)
    private readonly rolRepo: IRolRepository,
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarioRepo: IUsuarioRepository,
  ) {}

  // ── Usuarios ───────────────────────────────────────────────────────────────

  @ApiOperation({ summary: 'Listar todos los usuarios con sus rolId' })
  @Get('usuarios')
  listUsuarios() {
    return this.usuarioRepo.findAll().then((users) =>
      users.map((u) => ({
        id: u.id,
        username: u.username,
        email: u.email,
        estado: u.estado,
        fechaCreacion: u.fechaCreacion,
        rolId: u.rolId,
      })),
    );
  }

  // ── Roles ─────────────────────────────────────────────────────────────────

  @ApiOperation({ summary: 'Listar todos los roles con sus privilegios' })
  @Get('roles')
  listRoles() {
    return this.rolRepo.findAll();
  }

  @ApiOperation({ summary: 'Obtener un rol por id' })
  @Get('roles/:rolId')
  getRol(@Param('rolId', ParseIntPipe) rolId: number) {
    return this.rolRepo.findById(rolId);
  }

  @ApiOperation({ summary: 'Crear un rol, opcionalmente asignando privilegios' })
  @Post('roles')
  createRol(@Body() dto: CreateRolDto) {
    return this.createRolUseCase.execute(dto);
  }

  @ApiOperation({ summary: 'Actualizar nombre o descripción de un rol' })
  @Patch('roles/:rolId')
  updateRol(
    @Param('rolId', ParseIntPipe) rolId: number,
    @Body() dto: UpdateRolDto,
  ) {
    return this.updateRolUseCase.execute(rolId, dto);
  }

  @ApiOperation({ summary: 'Eliminar un rol' })
  @Delete('roles/:rolId')
  deleteRol(@Param('rolId', ParseIntPipe) rolId: number) {
    return this.deleteRolUseCase.execute(rolId);
  }

  @ApiOperation({ summary: 'Asignar un rol a un usuario' })
  @Post('roles/assign/:usuarioId')
  assignRol(
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
    @Body() dto: AssignRolDto,
  ) {
    return this.assignRolUseCase.execute(usuarioId, dto);
  }

  @ApiOperation({ summary: 'Reemplazar todos los privilegios de un rol' })
  @Put('roles/:rolId/privilegios')
  async setPrivilegios(
    @Param('rolId', ParseIntPipe) rolId: number,
    @Body() dto: SetPrivilegiosDto,
  ) {
    const rol = await this.rolRepo.findById(rolId);
    const currentIds = (rol?.privilegios ?? []).map((p) => p.id);
    // Remove privileges not in the new list
    const toRemove = currentIds.filter((id) => !dto.privilegioIds.includes(id));
    for (const id of toRemove) {
      await this.rolRepo.removePrivilegio(rolId, id);
    }
    // Add new privileges
    const toAdd = dto.privilegioIds.filter((id) => !currentIds.includes(id));
    for (const id of toAdd) {
      await this.rolRepo.addPrivilegio(rolId, id);
    }
    return this.rolRepo.findById(rolId);
  }

  @ApiOperation({ summary: 'Añadir un privilegio existente a un rol' })
  @Post('roles/:rolId/privilegios/:privilegioId')
  addPrivilegio(
    @Param('rolId', ParseIntPipe) rolId: number,
    @Param('privilegioId', ParseIntPipe) privilegioId: number,
  ) {
    return this.rolRepo
      .addPrivilegio(rolId, privilegioId)
      .then(() => ({ message: 'Privilegio añadido al rol' }));
  }

  @ApiOperation({ summary: 'Quitar un privilegio de un rol' })
  @Delete('roles/:rolId/privilegios/:privilegioId')
  removePrivilegio(
    @Param('rolId', ParseIntPipe) rolId: number,
    @Param('privilegioId', ParseIntPipe) privilegioId: number,
  ) {
    return this.rolRepo
      .removePrivilegio(rolId, privilegioId)
      .then(() => ({ message: 'Privilegio removido del rol' }));
  }

  // ── Privilegios ────────────────────────────────────────────────────────────

  @ApiOperation({ summary: 'Listar todos los privilegios disponibles' })
  @Get('privilegios')
  listPrivilegios() {
    return this.rolRepo.findAllPrivilegios();
  }

  @ApiOperation({ summary: 'Crear un nuevo privilegio' })
  @Post('privilegios')
  createPrivilegio(@Body() dto: CreatePrivilegioDto) {
    return this.createPrivilegioUseCase.execute(dto);
  }

  @ApiOperation({ summary: 'Actualizar un privilegio' })
  @Patch('privilegios/:privilegioId')
  updatePrivilegio(
    @Param('privilegioId', ParseIntPipe) privilegioId: number,
    @Body() dto: UpdatePrivilegioDto,
  ) {
    return this.updatePrivilegioUseCase.execute(privilegioId, dto);
  }

  @ApiOperation({ summary: 'Eliminar un privilegio' })
  @Delete('privilegios/:privilegioId')
  deletePrivilegio(@Param('privilegioId', ParseIntPipe) privilegioId: number) {
    return this.deletePrivilegioUseCase.execute(privilegioId);
  }
}
