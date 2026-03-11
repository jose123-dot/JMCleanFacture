import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity('cajas')
export class CajaOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ name: 'fecha_apertura' })
  fechaApertura: Date;

  @Column({ name: 'fecha_cierre', type: 'datetime', nullable: true })
  fechaCierre: Date | null;

  @Column({
    name: 'monto_apertura',
    type: 'decimal',
    precision: 18,
    scale: 2,
  })
  montoApertura: string;

  @Column({
    type: 'enum',
    enum: ['ABIERTA', 'CERRADA'],
    default: 'ABIERTA',
  })
  estado: string;

  @Column({ name: 'usuario_apertura_id' })
  usuarioAperturaId: number;

  @Column({ name: 'usuario_cierre_id', nullable: true, type: 'int' })
  usuarioCierreId: number | null;

  @Column({
    name: 'monto_cuadre_fisico',
    type: 'decimal',
    precision: 18,
    scale: 2,
    nullable: true,
  })
  montoCuadreFisico: string | null;

  @Column({
    name: 'monto_esperado',
    type: 'decimal',
    precision: 18,
    scale: 2,
    nullable: true,
  })
  montoEsperado: string | null;

  @Column({
    type: 'decimal',
    precision: 18,
    scale: 2,
    nullable: true,
  })
  diferencia: string | null;

  @Column({ type: 'text', nullable: true })
  observaciones: string | null;
}
