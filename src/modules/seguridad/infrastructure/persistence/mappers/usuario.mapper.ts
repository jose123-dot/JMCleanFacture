import { Usuario } from '../../../domain/entities/usuario.entity';
import { UsuarioOrmEntity } from '../orm-entities/usuario.orm-entity';

export class UsuarioMapper {
  static toDomain(orm: UsuarioOrmEntity): Usuario {
    return Usuario.create({
      id: orm.id,
      username: orm.username,
      passwordHash: orm.passwordHash,
      email: orm.email ?? null,
      estado: orm.estado,
      fechaCreacion: orm.fechaCreacion,
      rolId: orm.rolId ?? null,
    });
  }

  static toOrm(domain: Usuario): UsuarioOrmEntity {
    const orm = new UsuarioOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.username = domain.username;
    orm.passwordHash = domain.passwordHash;
    orm.email = domain.email ?? '';
    orm.estado = domain.estado;
    orm.rolId = domain.rolId ?? null;
    return orm;
  }
}
