import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToMany,
} from 'typeorm';
import { RolOrmEntity } from './rol.orm-entity';

@Entity('privilegios')
export class PrivilegioOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 60, unique: true })
  codigo: string;

  @Column({ length: 100 })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @ManyToMany(() => RolOrmEntity, (rol) => rol.privilegios)
  roles: RolOrmEntity[];
}
