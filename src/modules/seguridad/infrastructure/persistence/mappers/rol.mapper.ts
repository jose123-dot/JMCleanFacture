import { Rol } from '../../../domain/entities/rol.entity';
import { Privilegio } from '../../../domain/entities/privilegio.entity';
import { RolOrmEntity } from '../orm-entities/rol.orm-entity';
import { PrivilegioOrmEntity } from '../orm-entities/privilegio.orm-entity';

export class RolMapper {
  static toDomain(orm: RolOrmEntity): Rol {
    return Rol.create({
      id: orm.id,
      nombreRol: orm.nombreRol,
      descripcion: orm.descripcion ?? null,
      privilegios: (orm.privilegios ?? []).map((p) =>
        Privilegio.create({
          id: p.id,
          codigo: p.codigo,
          nombre: p.nombre,
          descripcion: p.descripcion,
        }),
      ),
    });
  }

  static toOrm(domain: Rol): RolOrmEntity {
    const orm = new RolOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.nombreRol = domain.nombreRol;
    orm.descripcion = domain.descripcion ?? null;
    orm.privilegios = [];
    return orm;
  }

  static privilegioToDomain(orm: PrivilegioOrmEntity): Privilegio {
    return Privilegio.create({
      id: orm.id,
      codigo: orm.codigo,
      nombre: orm.nombre,
      descripcion: orm.descripcion ?? null,
    });
  }

  static privilegioToOrm(domain: Privilegio): PrivilegioOrmEntity {
    const orm = new PrivilegioOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.codigo = domain.codigo;
    orm.nombre = domain.nombre;
    orm.descripcion = domain.descripcion ?? null;
    return orm;
  }
}
