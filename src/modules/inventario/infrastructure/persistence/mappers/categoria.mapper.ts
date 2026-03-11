import { Categoria } from '../../../domain/entities/categoria.entity';
import { CategoriaOrmEntity } from '../orm-entities/categoria.orm-entity';

export class CategoriaMapper {
  static toDomain(orm: CategoriaOrmEntity): Categoria {
    return Categoria.create({ id: orm.id, nombre: orm.nombre });
  }

  static toOrm(domain: Categoria): CategoriaOrmEntity {
    const orm = new CategoriaOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.nombre = domain.nombre;
    return orm;
  }
}
