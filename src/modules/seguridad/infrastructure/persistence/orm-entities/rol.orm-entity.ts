import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { PrivilegioOrmEntity } from './privilegio.orm-entity';

@Entity('roles')
export class RolOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'nombre_rol', length: 50, unique: true })
  nombreRol: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @ManyToMany(() => PrivilegioOrmEntity, (p) => p.roles, { eager: false })
  @JoinTable({
    name: 'rol_privilegios',
    joinColumn: { name: 'rol_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'privilegio_id', referencedColumnName: 'id' },
  })
  privilegios: PrivilegioOrmEntity[];
}
