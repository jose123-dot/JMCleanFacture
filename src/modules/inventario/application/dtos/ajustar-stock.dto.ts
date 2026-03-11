import { IsInt, IsPositive, IsString, IsNotEmpty, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AjustarStockDto {
  @ApiProperty({ example: 7, description: 'ID del producto a ajustar' })
  @IsInt()
  @IsPositive()
  productoId: number;

  @ApiProperty({
    example: 80,
    description: 'Valor absoluto de stock deseado después del ajuste. El sistema calcula el delta automáticamente.',
  })
  @IsInt()
  @IsPositive()
  nuevoStock: number;

  @ApiProperty({ example: 'Conteo físico de inventario — Dic 2025', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  motivo: string;
}
