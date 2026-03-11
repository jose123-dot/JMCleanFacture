import {
  IsString,
  IsOptional,
  IsNumber,
  IsPositive,
  IsInt,
  Min,
  MaxLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProductoDto {
  @ApiPropertyOptional({ example: 'Leche Entera 1L (Nuevo)', maxLength: 150 })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  nombre?: string;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @IsInt()
  @IsPositive()
  categoriaId?: number;

  @ApiPropertyOptional({ example: 99.00, description: 'Precio de venta (RD$)' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  precioVenta?: number;

  @ApiPropertyOptional({ example: 65.00, description: 'Costo de adquisición (RD$)' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  costo?: number;

  @ApiPropertyOptional({ example: 15, minimum: 0, description: 'Stock mínimo para alerta' })
  @IsOptional()
  @IsInt()
  @Min(0)
  stockMinimo?: number;
}
