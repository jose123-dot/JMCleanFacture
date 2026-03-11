import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';

/**
 * Decorator to declare required privileges on a controller or route handler.
 * All listed privileges must be present in the user's role.
 *
 * @example
 *   @RequirePermissions('crear_factura', 'ver_clientes')
 */
export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
