import {
  Inject,
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { UpdateProveedorDto } from '../dtos/update-proveedor.dto';
import { Proveedor } from '../../domain/entities/proveedor.entity';
import { IProveedorRepository, PROVEEDOR_REPOSITORY } from '../../domain/ports/proveedor.repository.port';
import { RncCedula } from '@shared/domain/value-objects/rnc-cedula.value-object';

@Injectable()
export class UpdateProveedorUseCase {
  constructor(
    @Inject(PROVEEDOR_REPOSITORY)
    private readonly proveedorRepo: IProveedorRepository,
  ) {}

  async execute(id: number, dto: UpdateProveedorDto): Promise<Proveedor> {
    const proveedor = await this.proveedorRepo.findById(id);
    if (!proveedor) {
      throw new NotFoundException(`Proveedor con id ${id} no encontrado`);
    }

    let nuevoRnc: RncCedula | null | undefined = undefined;

    if (dto.rncCedula !== undefined) {
      if (dto.rncCedula === '' || dto.rncCedula === null) {
        nuevoRnc = null;
      } else {
        try {
          nuevoRnc = RncCedula.of(dto.rncCedula);
        } catch (e: any) {
          throw new BadRequestException(e.message);
        }

        const currentDigits = proveedor.rncCedula?.toString();
        if (nuevoRnc.toString() !== currentDigits) {
          const existing = await this.proveedorRepo.findByRncCedula(nuevoRnc.toString());
          if (existing && !existing.equals(proveedor)) {
            throw new ConflictException(
              `Ya existe un proveedor con el RNC/Cédula "${nuevoRnc.toFormatted()}"`,
            );
          }
        }
      }
    }

    const actualizado = proveedor.withUpdatedData({
      nombreEmpresa: dto.nombreEmpresa,
      rncCedula: nuevoRnc,
      telefono: dto.telefono,
    });

    return this.proveedorRepo.save(actualizado);
  }
}
