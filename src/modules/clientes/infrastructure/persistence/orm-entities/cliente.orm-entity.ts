import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('clientes')
export class ClienteOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  nombre: string;

  @Column({ type: 'varchar', name: 'rnc_cedula', length: 20, nullable: true, unique: true })
  rncCedula: string | null;

  @Column({ type: 'text', nullable: true })
  direccion: string | null;
}
