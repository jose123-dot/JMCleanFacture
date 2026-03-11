import { IsInt, IsPositive, IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegistrarEntradaDto {
  @ApiProperty({ example: 7, description: 'ID del producto al que se le registra la entrada' })
  @IsInt()
  @IsPositive()
  productoId: number;

  @ApiProperty({ example: 50, description: 'Cantidad de unidades recibidas' })
  @IsInt()
  @IsPositive()
  cantidad: number;

  @ApiPropertyOptional({ example: 'Compra a proveedor — Factura 00156', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  motivo?: string;
}
