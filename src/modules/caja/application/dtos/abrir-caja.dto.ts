import { IsNumber, IsPositive } from 'class-validator';

export class AbrirCajaDto {
  @IsNumber()
  @IsPositive()
  montoApertura: number;
}
