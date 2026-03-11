import {
  IsString, IsNotEmpty, IsIn, IsNumber, IsOptional, Min, Max, MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateConceptoSalarialDto {
  @ApiProperty({ example: 'Bono de Productividad', maxLength: 50 })
  @IsString() @IsNotEmpty() @MaxLength(50)
  nombre: string;

  @ApiProperty({ example: 'Ingreso', enum: ['Ingreso', 'Deduccion'] })
  @IsIn(['Ingreso', 'Deduccion'])
  tipo: 'Ingreso' | 'Deduccion';

  @ApiPropertyOptional({
    example: 5000.00,
    description: 'Monto fijo en RD$. Usar 0 si se prefiere porcentaje. No puede coexistir con porcentaje > 0.',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  montoFijo?: number;

  @ApiPropertyOptional({
    example: 5,
    minimum: 0,
    maximum: 100,
    description: 'Porcentaje sobre el salario bruto (0–100). No puede coexistir con montoFijo > 0.',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0) @Max(100)
  porcentaje?: number;
}

export class UpdateConceptoSalarialDto {
  @ApiPropertyOptional({ example: 'Bono de Productividad Mensual', maxLength: 50 })
  @IsOptional()
  @IsString() @IsNotEmpty() @MaxLength(50)
  nombre?: string;

  @ApiPropertyOptional({ example: 'Ingreso', enum: ['Ingreso', 'Deduccion'] })
  @IsOptional()
  @IsIn(['Ingreso', 'Deduccion'])
  tipo?: 'Ingreso' | 'Deduccion';

  @ApiPropertyOptional({ example: 6000.00 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  montoFijo?: number;

  @ApiPropertyOptional({ example: 6, minimum: 0, maximum: 100 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0) @Max(100)
  porcentaje?: number;
}
