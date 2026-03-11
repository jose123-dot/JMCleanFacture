import { Type } from 'class-transformer';
import {
  IsInt,
  IsPositive,
  IsOptional,
  IsString,
  IsArray,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateInvoiceItemDto {
  @ApiProperty({ example: 7, description: 'ID del producto' })
  @IsInt()
  @IsPositive()
  productoId: number;

  @ApiProperty({ example: 3, description: 'Cantidad de unidades a facturar' })
  @IsInt()
  @IsPositive()
  cantidad: number;
}

export class CreateInvoiceDto {
  @ApiProperty({ example: 12, description: 'ID del cliente' })
  @IsInt()
  @IsPositive()
  clienteId: number;

  @ApiPropertyOptional({
    example: 'B0100000001',
    description: 'Número de Comprobante Fiscal (NCF) — 11 caracteres',
  })
  @IsOptional()
  @IsString()
  ncf?: string;

  @ApiProperty({
    type: [CreateInvoiceItemDto],
    description: 'Al menos un ítem. El ITBIS (18%) se calcula automáticamente.',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceItemDto)
  items: CreateInvoiceItemDto[];
}
