import { IsNumber, IsPositive, IsOptional, IsString } from 'class-validator';

export class CerrarCajaDto {
  /** Monto físico contado por el cajero al momento del cierre */
  @IsNumber()
  @IsPositive()
  montoCuadreFisico: number;

  @IsString()
  @IsOptional()
  observaciones?: string;
}
