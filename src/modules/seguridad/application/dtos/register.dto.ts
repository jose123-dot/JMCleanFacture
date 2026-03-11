import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsOptional,
  IsInt,
  Min,
  MinLength,
  MaxLength,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'jperez', minLength: 3, maxLength: 50, description: 'Nombre de usuario único' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(50)
  username: string;

  @ApiProperty({
    example: 'Admin123',
    minLength: 8,
    description: 'Mínimo 8 caracteres, al menos una mayúscula, una minúscula y un número',
  })
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, {
    message: 'La contraseña debe tener al menos una mayúscula, una minúscula y un número',
  })
  password: string;

  @ApiPropertyOptional({ example: 'jperez@empresa.com', description: 'Correo electrónico (opcional)' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 1, description: 'ID del rol a asignar al usuario (opcional)' })
  @IsOptional()
  @IsInt()
  @Min(1)
  rolId?: number;
}
