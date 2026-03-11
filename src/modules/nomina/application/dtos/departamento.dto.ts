import { IsString, IsNotEmpty, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDepartamentoDto {
  @ApiProperty({ example: 'Recursos Humanos', maxLength: 100 })
  @IsString() @IsNotEmpty() @MaxLength(100)
  nombre: string;
}

export class UpdateDepartamentoDto {
  @ApiProperty({ example: 'Recursos Humanos y Nómina', maxLength: 100 })
  @IsString() @IsNotEmpty() @MaxLength(100)
  nombre: string;
}
