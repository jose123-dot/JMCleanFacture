import {
  IsString, IsNotEmpty, IsOptional, IsInt, IsPositive, IsDateString,
  MaxLength, Matches, IsIn,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEmpleadoDto {
  @ApiProperty({ example: 'Juan', maxLength: 100 })
  @IsString() @IsNotEmpty() @MaxLength(100)
  nombre: string;

  @ApiProperty({ example: 'Pérez', maxLength: 100 })
  @IsString() @IsNotEmpty() @MaxLength(100)
  apellido: string;

  @ApiProperty({ example: '001-1234567-8', description: 'Cédula dominicana: formato XXX-XXXXXXX-X' })
  @IsString()
  @Matches(/^\d{3}-?\d{7}-?\d$/, { message: 'La cédula debe tener formato XXX-XXXXXXX-X' })
  cedula: string;

  @ApiProperty({ example: '2024-01-15', description: 'Fecha de ingreso en formato ISO (YYYY-MM-DD)' })
  @IsDateString()
  fechaIngreso: string;

  @ApiPropertyOptional({ example: 2, description: 'ID del departamento (opcional)' })
  @IsOptional()
  @IsInt() @IsPositive()
  departamentoId?: number;

  @ApiProperty({ example: 5, description: 'ID del cargo. El salario base se toma del cargo.' })
  @IsInt() @IsPositive()
  cargoId: number;
}

export class UpdateEmpleadoDto {
  @ApiPropertyOptional({ example: 'Juan Carlos', maxLength: 100 })
  @IsOptional()
  @IsString() @IsNotEmpty() @MaxLength(100)
  nombre?: string;

  @ApiPropertyOptional({ example: 'Pérez Martínez', maxLength: 100 })
  @IsOptional()
  @IsString() @IsNotEmpty() @MaxLength(100)
  apellido?: string;

  @ApiPropertyOptional({ example: '001-1234567-8', description: 'Cédula dominicana: formato XXX-XXXXXXX-X' })
  @IsOptional()
  @IsString()
  @Matches(/^\d{3}-?\d{7}-?\d$/, { message: 'La cédula debe tener formato XXX-XXXXXXX-X' })
  cedula?: string;

  @ApiPropertyOptional({ example: '2024-06-01' })
  @IsOptional()
  @IsDateString()
  fechaIngreso?: string;

  @ApiPropertyOptional({ example: 3 })
  @IsOptional()
  @IsInt() @IsPositive()
  departamentoId?: number;

  @ApiPropertyOptional({ example: 7, description: 'Cambiar cargo actualiza el salarioBase automáticamente' })
  @IsOptional()
  @IsInt() @IsPositive()
  cargoId?: number;
}

export class CambiarEstadoEmpleadoDto {
  @ApiProperty({ example: 'Inactivo', enum: ['Activo', 'Inactivo'] })
  @IsIn(['Activo', 'Inactivo'])
  estado: 'Activo' | 'Inactivo';
}
