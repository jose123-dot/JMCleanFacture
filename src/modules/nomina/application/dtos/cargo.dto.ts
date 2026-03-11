import { IsString, IsNotEmpty, IsNumber, IsPositive, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCargoDto {
  @ApiProperty({ example: 'Analista de Sistemas', maxLength: 100 })
  @IsString() @IsNotEmpty() @MaxLength(100)
  nombreCargo: string;

  @ApiProperty({ example: 45000.00, description: 'Salario base mensual en RD$' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  salarioBase: number;
}

export class UpdateCargoDto {
  @ApiPropertyOptional({ example: 'Analista de Sistemas Senior', maxLength: 100 })
  @IsOptional()
  @IsString() @IsNotEmpty() @MaxLength(100)
  nombreCargo?: string;

  @ApiPropertyOptional({ example: 55000.00, description: 'Nuevo salario base mensual en RD$' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  salarioBase?: number;
}
