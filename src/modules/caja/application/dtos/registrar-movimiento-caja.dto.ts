import {
  IsEnum,
  IsNumber,
  IsPositive,
  IsString,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';
import { TipoMovimientoCaja } from '../../domain/entities/movimiento-caja.entity';

export class RegistrarMovimientoCajaDto {
  @IsEnum(['INGRESO', 'EGRESO'])
  tipo: TipoMovimientoCaja;

  @IsNumber()
  @IsPositive()
  monto: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  concepto: string;
}
