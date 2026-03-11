import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { RolOrmEntity } from './rol.orm-entity';

@Entity('usuarios')
export class UsuarioOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, unique: true })
  username: string;

  @Column({ name: 'password_hash', length: 255 })
  passwordHash: string;

  @Column({ length: 100, unique: true, nullable: true })
  email: string;

  @Column({ default: true })
  estado: boolean;

  @CreateDateColumn({ name: 'fecha_creacion' })
  fechaCreacion: Date;

  @Column({ name: 'rol_id', nullable: true, type: 'int' })
  rolId: number | null;

  @ManyToOne(() => RolOrmEntity, { nullable: true, eager: false })
  @JoinColumn({ name: 'rol_id' })
  rol: RolOrmEntity | null;
}
