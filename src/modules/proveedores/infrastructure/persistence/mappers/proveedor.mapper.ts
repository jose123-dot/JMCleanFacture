import { Proveedor } from '../../../domain/entities/proveedor.entity';
import { ProveedorOrmEntity } from '../orm-entities/proveedor.orm-entity';
import { RncCedula } from '@shared/domain/value-objects/rnc-cedula.value-object';

export class ProveedorMapper {
  static toDomain(orm: ProveedorOrmEntity): Proveedor {
    return Proveedor.create({
      id: orm.id,
      nombreEmpresa: orm.nombreEmpresa,
      rncCedula: RncCedula.tryOf(orm.rncCedula),
      telefono: orm.telefono,
    });
  }

  static toOrm(domain: Proveedor): ProveedorOrmEntity {
    const orm = new ProveedorOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.nombreEmpresa = domain.nombreEmpresa;
    orm.rncCedula = domain.rncCedula?.toString() ?? null;
    orm.telefono = domain.telefono;
    return orm;
  }
}
