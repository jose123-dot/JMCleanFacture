import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('departamentos')
export class DepartamentoOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  nombre: string;
}
