import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateClienteDto {
  @ApiProperty({ example: 'Supermercados La Nacional', maxLength: 150 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nombre: string;

  @ApiPropertyOptional({
    example: '130-12345678-9',
    maxLength: 20,
    description: 'RNC (9 dígitos, persona jurídica) o Cédula (11 dígitos, persona física)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  rncCedula?: string;

  @ApiPropertyOptional({ example: 'Av. Winston Churchill 1099, Santo Domingo' })
  @IsOptional()
  @IsString()
  direccion?: string;
}
