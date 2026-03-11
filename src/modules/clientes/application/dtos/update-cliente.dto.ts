import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateClienteDto {
  @ApiPropertyOptional({ example: 'Supermercados La Nacional S.A.', maxLength: 150 })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  nombre?: string;

  @ApiPropertyOptional({ example: '130-12345678-9', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  rncCedula?: string;

  @ApiPropertyOptional({ example: 'Av. Núñez de Cáceres 23, Santiago' })
  @IsOptional()
  @IsString()
  direccion?: string;
}
