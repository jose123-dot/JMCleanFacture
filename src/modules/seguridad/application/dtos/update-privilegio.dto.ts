import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdatePrivilegioDto {
  @ApiPropertyOptional({ example: 'crear_factura', maxLength: 60 })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  codigo?: string;

  @ApiPropertyOptional({ example: 'Crear Factura', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  nombre?: string;

  @ApiPropertyOptional({ example: 'Permite emitir facturas', nullable: true })
  @IsOptional()
  @IsString()
  descripcion?: string | null;
}
