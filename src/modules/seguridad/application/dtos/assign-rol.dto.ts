import { IsInt } from 'class-validator';

export class AssignRolDto {
  @IsInt()
  rolId: number;
}
