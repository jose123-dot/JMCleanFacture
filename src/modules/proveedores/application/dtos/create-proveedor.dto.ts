import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProveedorDto {
  @ApiProperty({ example: 'Distribuidora del Caribe SRL', maxLength: 150 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nombreEmpresa: string;

  @ApiPropertyOptional({
    example: '130-98765432-1',
    maxLength: 20,
    description: 'RNC (9 dígitos) o Cédula (11 dígitos)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  rncCedula?: string;

  @ApiPropertyOptional({ example: '809-555-1234', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefono?: string;
}
