import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateRolDto {
  @ApiPropertyOptional({ example: 'Administrador', maxLength: 50 })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  nombreRol?: string;

  @ApiPropertyOptional({ example: 'Acceso total al sistema', nullable: true })
  @IsOptional()
  @IsString()
  descripcion?: string | null;
}
