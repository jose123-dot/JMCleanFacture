import { Departamento } from '../../../domain/entities/departamento.entity';
import { DepartamentoOrmEntity } from '../orm-entities/departamento.orm-entity';

export class DepartamentoMapper {
  static toDomain(orm: DepartamentoOrmEntity): Departamento {
    return Departamento.create(orm.id, orm.nombre);
  }

  static toOrm(domain: Departamento): DepartamentoOrmEntity {
    const orm = new DepartamentoOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.nombre = domain.nombre;
    return orm;
  }
}
