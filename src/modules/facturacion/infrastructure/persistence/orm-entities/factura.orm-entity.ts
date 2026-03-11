import {
  Entity,
  Column,
  OneToMany,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';
import { FacturaDetalleOrmEntity } from './factura-detalle.orm-entity';

@Entity('facturas')
export class FacturaOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn()
  fecha: Date;

  @Column({ name: 'cliente_id', nullable: true })
  clienteId: number;

  @Column({ name: 'usuario_id', nullable: true })
  usuarioId: number;

  @Column({ length: 20, nullable: true })
  ncf: string;

  @Column({ name: 'total_itbis', type: 'decimal', precision: 18, scale: 2, nullable: true })
  totalItbis: string;

  @Column({ name: 'total_factura', type: 'decimal', precision: 18, scale: 2, nullable: true })
  totalFactura: string;

  @OneToMany(() => FacturaDetalleOrmEntity, (d) => d.factura, { cascade: true, eager: true })
  detalles: FacturaDetalleOrmEntity[];
}
