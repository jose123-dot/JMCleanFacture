import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('conceptos_salariales')
export class ConceptoSalarialOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  nombre: string;

  @Column({ type: 'enum', enum: ['Ingreso', 'Deduccion'] })
  tipo: 'Ingreso' | 'Deduccion';

  @Column({ name: 'monto_fijo', type: 'decimal', precision: 18, scale: 2, default: '0.00' })
  montoFijo: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: '0.00' })
  porcentaje: string;
}
