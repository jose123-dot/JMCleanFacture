import { Cargo } from '../../../domain/entities/cargo.entity';
import { CargoOrmEntity } from '../orm-entities/cargo.orm-entity';
import { Money } from '@shared/domain/value-objects/money.value-object';

export class CargoMapper {
  static toDomain(orm: CargoOrmEntity): Cargo {
    return Cargo.create({
      id: orm.id,
      nombreCargo: orm.nombreCargo,
      salarioBase: Money.of(orm.salarioBase),
    });
  }

  static toOrm(domain: Cargo): CargoOrmEntity {
    const orm = new CargoOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.nombreCargo = domain.nombreCargo;
    orm.salarioBase = domain.salarioBase.toString();
    return orm;
  }
}
