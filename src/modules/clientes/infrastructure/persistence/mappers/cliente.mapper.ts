import { Cliente } from '../../../domain/entities/cliente.entity';
import { ClienteOrmEntity } from '../orm-entities/cliente.orm-entity';
import { RncCedula } from '@shared/domain/value-objects/rnc-cedula.value-object';

export class ClienteMapper {
  static toDomain(orm: ClienteOrmEntity): Cliente {
    return Cliente.create({
      id: orm.id,
      nombre: orm.nombre,
      rncCedula: RncCedula.tryOf(orm.rncCedula),
      direccion: orm.direccion,
    });
  }

  static toOrm(domain: Cliente): ClienteOrmEntity {
    const orm = new ClienteOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.nombre = domain.nombre;
    orm.rncCedula = domain.rncCedula?.toString() ?? null;
    orm.direccion = domain.direccion;
    return orm;
  }
}
