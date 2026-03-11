import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CategoriaOrmEntity } from './categoria.orm-entity';

@Entity('productos')
export class ProductoOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150, unique: true })
  nombre: string;

  @Column({ type: 'int', name: 'categoria_id', nullable: true })
  categoriaId: number | null;

  // eager:true so that categoriaNombre is always available in the mapper
  @ManyToOne(() => CategoriaOrmEntity, { nullable: true, eager: true })
  @JoinColumn({ name: 'categoria_id' })
  categoria: CategoriaOrmEntity;

  @Column({ name: 'precio_venta', type: 'decimal', precision: 18, scale: 2 })
  precioVenta: string;

  @Column({ type: 'decimal', precision: 18, scale: 2 })
  costo: string;

  @Column({ name: 'stock_actual', type: 'int', default: 0 })
  stockActual: number;

  @Column({ name: 'stock_minimo', type: 'int', default: 5 })
  stockMinimo: number;
}
