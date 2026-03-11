import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('cargos')
export class CargoOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'nombre_cargo', length: 100 })
  nombreCargo: string;

  @Column({ name: 'salario_base', type: 'decimal', precision: 18, scale: 2 })
  salarioBase: string;
}
