import { Entity, Column, ManyToOne, JoinColumn, PrimaryGeneratedColumn } from 'typeorm';
import { NominaOrmEntity } from './nomina.orm-entity';

@Entity('nomina_detalle')
export class NominaDetalleOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'nomina_id' })
  nominaId: number;

  @ManyToOne(() => NominaOrmEntity, (n) => n.detalles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'nomina_id' })
  nomina: NominaOrmEntity;

  @Column({ name: 'empleado_id' })
  empleadoId: number;

  @Column({ name: 'concepto_id' })
  conceptoId: number;

  @Column({ name: 'nombre_concepto', length: 100 })
  nombreConcepto: string;

  @Column({ type: 'enum', enum: ['Ingreso', 'Deduccion'] })
  tipo: 'Ingreso' | 'Deduccion';

  @Column({ name: 'monto_aplicado', type: 'decimal', precision: 18, scale: 2 })
  montoAplicado: string;
}
