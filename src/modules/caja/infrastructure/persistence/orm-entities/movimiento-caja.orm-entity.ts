import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity('movimientos_caja')
export class MovimientoCajaOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'caja_id' })
  cajaId: number;

  @Column({ type: 'enum', enum: ['INGRESO', 'EGRESO'] })
  tipo: string;

  @Column({ type: 'decimal', precision: 18, scale: 2 })
  monto: string;

  @Column({ length: 255 })
  concepto: string;

  @CreateDateColumn()
  fecha: Date;

  @Column({ name: 'usuario_id' })
  usuarioId: number;
}
