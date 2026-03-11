import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { FacturaOrmEntity } from './factura.orm-entity';
import { ProductoOrmEntity } from '@modules/inventario/infrastructure/persistence/orm-entities/producto.orm-entity';

@Entity('factura_detalle')
export class FacturaDetalleOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'factura_id' })
  facturaId: number;

  @ManyToOne(() => FacturaOrmEntity, (f) => f.detalles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'factura_id' })
  factura: FacturaOrmEntity;

  @Column({ name: 'producto_id' })
  productoId: number;

  @ManyToOne(() => ProductoOrmEntity, { eager: false })
  @JoinColumn({ name: 'producto_id' })
  producto: ProductoOrmEntity;

  @Column({ type: 'int' })
  cantidad: number;

  @Column({ name: 'precio_unitario', type: 'decimal', precision: 18, scale: 2 })
  precioUnitario: string;

  @Column({ type: 'decimal', precision: 18, scale: 2 })
  subtotal: string;
}
