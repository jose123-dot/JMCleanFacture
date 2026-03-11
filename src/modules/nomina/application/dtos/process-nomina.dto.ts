import { IsString, IsNotEmpty, IsOptional, IsArray, IsInt, IsPositive } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ProcessNominaDto {
  @ApiProperty({ example: 'Enero 2026 - Q1', description: 'Identificador del período de nómina (quincenal)' })
  @IsString()
  @IsNotEmpty()
  periodo: string;

  @ApiPropertyOptional({
    example: [1, 3, 5],
    description: 'IDs de empleados a incluir. Si se omite, se procesan todos los empleados activos.',
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @IsPositive({ each: true })
  empleadoIds?: number[];

  @ApiPropertyOptional({
    example: [2, 4],
    description: 'IDs de conceptos salariales extra (bonos, deducciones adicionales) a aplicar.',
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @IsPositive({ each: true })
  conceptoExtrasIds?: number[];
}
