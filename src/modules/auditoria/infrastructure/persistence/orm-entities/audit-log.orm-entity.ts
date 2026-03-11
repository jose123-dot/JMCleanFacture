import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity('audit_logs')
export class AuditLogOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'usuario_id', nullable: true, type: 'int' })
  usuarioId: number | null;

  @Column({ length: 10 })
  accion: string;

  @Column({ length: 100 })
  modulo: string;

  @Column({ length: 500 })
  endpoint: string;

  @Column({ type: 'text', nullable: true })
  payload: string | null;

  @Column({ name: 'status_code', type: 'int' })
  statusCode: number;

  @CreateDateColumn()
  fecha: Date;
}
