import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';

export class CreatePrivilegioDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  codigo: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre: string;

  @IsString()
  @IsOptional()
  descripcion?: string;
}
