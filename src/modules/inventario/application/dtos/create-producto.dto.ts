import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsOptional,
  IsInt,
  Min,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductoDto {
  @ApiProperty({ example: 'Leche Entera 1L', maxLength: 150 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nombre: string;

  @ApiPropertyOptional({ example: 3, description: 'ID de la categoría (opcional)' })
  @IsOptional()
  @IsInt()
  @IsPositive()
  categoriaId?: number;

  @ApiProperty({ example: 95.00, description: 'Precio de venta al público (RD$)' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  precioVenta: number;

  @ApiProperty({ example: 62.50, description: 'Costo de adquisición (RD$)' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  costo: number;

  @ApiPropertyOptional({ example: 100, minimum: 0, description: 'Stock inicial al crear el producto' })
  @IsOptional()
  @IsInt()
  @Min(0)
  stockInicial?: number;

  @ApiPropertyOptional({ example: 10, minimum: 0, description: 'Stock mínimo para alerta de bajo stock' })
  @IsOptional()
  @IsInt()
  @Min(0)
  stockMinimo?: number;
}
