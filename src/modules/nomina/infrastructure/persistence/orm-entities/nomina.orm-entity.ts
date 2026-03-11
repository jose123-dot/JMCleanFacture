import {
  Entity,
  Column,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { NominaDetalleOrmEntity } from './nomina-detalle.orm-entity';

@Entity('nominas')
export class NominaOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'fecha_proceso', type: 'date' })
  fechaProceso: Date;

  @Column({ length: 50 })
  periodo: string;

  @Column({ name: 'total_bruto', type: 'decimal', precision: 18, scale: 2, nullable: true })
  totalBruto: string;

  @Column({ name: 'total_neto', type: 'decimal', precision: 18, scale: 2, nullable: true })
  totalNeto: string;

  @Column({ name: 'usuario_id', nullable: true })
  usuarioId: number;

  @OneToMany(() => NominaDetalleOrmEntity, (d) => d.nomina, { cascade: true, eager: true })
  detalles: NominaDetalleOrmEntity[];
}
