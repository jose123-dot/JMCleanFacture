import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProveedorDto {
  @ApiPropertyOptional({ example: 'Distribuidora del Caribe SRL', maxLength: 150 })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  nombreEmpresa?: string;

  @ApiPropertyOptional({ example: '130-98765432-1', maxLength: 20 })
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
