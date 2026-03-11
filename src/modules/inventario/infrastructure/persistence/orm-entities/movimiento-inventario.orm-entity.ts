import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';
import { ProductoOrmEntity } from './producto.orm-entity';

@Entity('movimientos_inventario')
export class MovimientoInventarioOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'producto_id' })
  productoId: number;

  @ManyToOne(() => ProductoOrmEntity, { eager: false })
  @JoinColumn({ name: 'producto_id' })
  producto: ProductoOrmEntity;

  @Column({ type: 'enum', enum: ['Entrada', 'Salida'] })
  tipo: 'Entrada' | 'Salida';

  @Column({ type: 'int' })
  cantidad: number;

  @Column({ length: 100, nullable: true })
  motivo: string;

  @CreateDateColumn()
  fecha: Date;

  @Column({ name: 'usuario_id', nullable: true })
  usuarioId: number;
}
