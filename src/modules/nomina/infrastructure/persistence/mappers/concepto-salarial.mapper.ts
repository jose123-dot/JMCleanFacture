import { ConceptoSalarial } from '../../../domain/entities/concepto-salarial.entity';
import { ConceptoSalarialOrmEntity } from '../orm-entities/concepto-salarial.orm-entity';
import { Money } from '@shared/domain/value-objects/money.value-object';

export class ConceptoSalarialMapper {
  static toDomain(orm: ConceptoSalarialOrmEntity): ConceptoSalarial {
    return ConceptoSalarial.create({
      id: orm.id,
      nombre: orm.nombre,
      tipo: orm.tipo,
      montoFijo: Money.of(orm.montoFijo),
      porcentaje: Number(orm.porcentaje),
    });
  }

  static toOrm(domain: ConceptoSalarial): ConceptoSalarialOrmEntity {
    const orm = new ConceptoSalarialOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.nombre = domain.nombre;
    orm.tipo = domain.tipo;
    orm.montoFijo = domain.montoFijo.toString();
    orm.porcentaje = domain.porcentaje.toString();
    return orm;
  }
}
