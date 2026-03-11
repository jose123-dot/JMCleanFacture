import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { DepartamentoOrmEntity } from './departamento.orm-entity';
import { CargoOrmEntity } from './cargo.orm-entity';

@Entity('empleados')
export class EmpleadoOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  nombre: string;

  @Column({ length: 100 })
  apellido: string;

  @Column({ length: 20, unique: true })
  cedula: string;

  @Column({ name: 'fecha_ingreso', type: 'date' })
  fechaIngreso: Date;

  @Column({ type: 'int', name: 'departamento_id', nullable: true })
  departamentoId: number | null;

  @ManyToOne(() => DepartamentoOrmEntity, { nullable: true, eager: true })
  @JoinColumn({ name: 'departamento_id' })
  departamento: DepartamentoOrmEntity;

  @Column({ type: 'int', name: 'cargo_id', nullable: true })
  cargoId: number | null;

  @ManyToOne(() => CargoOrmEntity, { nullable: true, eager: true })
  @JoinColumn({ name: 'cargo_id' })
  cargo: CargoOrmEntity;

  @Column({ length: 20, default: 'Activo' })
  estado: string;
}
