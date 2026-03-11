import { Empleado, EstadoEmpleado } from '../../../domain/entities/empleado.entity';
import { EmpleadoOrmEntity } from '../orm-entities/empleado.orm-entity';
import { Money } from '@shared/domain/value-objects/money.value-object';

export class EmpleadoMapper {
  static toDomain(orm: EmpleadoOrmEntity): Empleado {
    return Empleado.create({
      id: orm.id,
      nombre: orm.nombre,
      apellido: orm.apellido,
      cedula: orm.cedula,
      fechaIngreso: orm.fechaIngreso,
      departamentoId: orm.departamentoId,
      departamentoNombre: orm.departamento?.nombre ?? null,
      cargoId: orm.cargoId,
      cargoNombre: orm.cargo?.nombreCargo ?? null,
      salarioBase: orm.cargo ? Money.of(orm.cargo.salarioBase) : Money.zero(),
      estado: orm.estado as EstadoEmpleado,
    });
  }

  static toOrm(domain: Empleado): EmpleadoOrmEntity {
    const orm = new EmpleadoOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.nombre = domain.nombre;
    orm.apellido = domain.apellido;
    orm.cedula = domain.cedula;
    orm.fechaIngreso = domain.fechaIngreso;
    orm.departamentoId = domain.departamentoId;
    orm.cargoId = domain.cargoId;
    orm.estado = domain.estado;
    return orm;
  }
}
