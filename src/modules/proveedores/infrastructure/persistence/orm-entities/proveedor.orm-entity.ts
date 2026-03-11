import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('proveedores')
export class ProveedorOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'nombre_empresa', length: 150 })
  nombreEmpresa: string;

  @Column({ type: 'varchar', name: 'rnc_cedula', length: 20, nullable: true, unique: true })
  rncCedula: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telefono: string | null;
}
