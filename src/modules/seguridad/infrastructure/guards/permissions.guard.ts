import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  PERMISSIONS_KEY,
} from '../decorators/require-permissions.decorator';
import { IRolRepository, ROL_REPOSITORY } from '../../domain/ports/rol.repository.port';

/**
 * Guard that validates the authenticated user holds all required privileges.
 * Must be applied AFTER JwtAuthGuard so that req.user is populated.
 *
 * @example
 *   @UseGuards(JwtAuthGuard, PermissionsGuard)
 *   @RequirePermissions('crear_factura')
 *   @Post()
 *   create() { ... }
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(ROL_REPOSITORY)
    private readonly rolRepo: IRolRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // No permissions required — allow through
    if (!required || required.length === 0) return true;

    const request = context.switchToHttp().getRequest<{
      user?: { id: number; username: string };
    }>();

    if (!request.user) {
      throw new ForbiddenException('No autenticado');
    }

    const rol = await this.rolRepo.findByUsuarioId(request.user.id);

    if (!rol) {
      throw new ForbiddenException(
        'El usuario no tiene un rol asignado. Contacte al administrador.',
      );
    }

    if (!rol.hasAllPrivilegios(required)) {
      const missing = required.filter((p) => !rol.hasPrivilegio(p));
      throw new ForbiddenException(
        `Acceso denegado. Privilegios faltantes: ${missing.join(', ')}`,
      );
    }

    return true;
  }
}
