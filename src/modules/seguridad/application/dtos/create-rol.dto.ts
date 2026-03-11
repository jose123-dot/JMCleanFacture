import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsInt,
  MaxLength,
} from 'class-validator';

export class CreateRolDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  nombreRol: string;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  privilegioIds?: number[];
}
