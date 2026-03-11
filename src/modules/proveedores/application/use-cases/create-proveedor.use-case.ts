import { Inject, Injectable, ConflictException, BadRequestException } from '@nestjs/common';
import { CreateProveedorDto } from '../dtos/create-proveedor.dto';
import { Proveedor } from '../../domain/entities/proveedor.entity';
import { IProveedorRepository, PROVEEDOR_REPOSITORY } from '../../domain/ports/proveedor.repository.port';
import { RncCedula } from '@shared/domain/value-objects/rnc-cedula.value-object';

@Injectable()
export class CreateProveedorUseCase {
  constructor(
    @Inject(PROVEEDOR_REPOSITORY)
    private readonly proveedorRepo: IProveedorRepository,
  ) {}

  async execute(dto: CreateProveedorDto): Promise<Proveedor> {
    let rncCedula: RncCedula | null = null;

    if (dto.rncCedula) {
      try {
        rncCedula = RncCedula.of(dto.rncCedula);
      } catch (e: any) {
        throw new BadRequestException(e.message);
      }

      const existing = await this.proveedorRepo.findByRncCedula(rncCedula.toString());
      if (existing) {
        throw new ConflictException(
          `Ya existe un proveedor con el RNC/Cédula "${rncCedula.toFormatted()}"`,
        );
      }
    }

    const proveedor = Proveedor.create({
      id: 0,
      nombreEmpresa: dto.nombreEmpresa,
      rncCedula,
      telefono: dto.telefono ?? null,
    });

    return this.proveedorRepo.save(proveedor);
  }
}
