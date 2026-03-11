import {
  Inject,
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { UpdateClienteDto } from '../dtos/update-cliente.dto';
import { Cliente } from '../../domain/entities/cliente.entity';
import { IClienteRepository, CLIENTE_REPOSITORY } from '../../domain/ports/cliente.repository.port';
import { RncCedula } from '@shared/domain/value-objects/rnc-cedula.value-object';

@Injectable()
export class UpdateClienteUseCase {
  constructor(
    @Inject(CLIENTE_REPOSITORY)
    private readonly clienteRepo: IClienteRepository,
  ) {}

  async execute(id: number, dto: UpdateClienteDto): Promise<Cliente> {
    const cliente = await this.clienteRepo.findById(id);
    if (!cliente) {
      throw new NotFoundException(`Cliente con id ${id} no encontrado`);
    }

    let nuevoRnc: RncCedula | null | undefined = undefined; // undefined = sin cambio

    if (dto.rncCedula !== undefined) {
      if (dto.rncCedula === '' || dto.rncCedula === null) {
        nuevoRnc = null;
      } else {
        try {
          nuevoRnc = RncCedula.of(dto.rncCedula);
        } catch (e: any) {
          throw new BadRequestException(e.message);
        }

        // Only check uniqueness if the value actually changed
        const currentDigits = cliente.rncCedula?.toString();
        if (nuevoRnc.toString() !== currentDigits) {
          const existing = await this.clienteRepo.findByRncCedula(nuevoRnc.toString());
          if (existing && !existing.equals(cliente)) {
            throw new ConflictException(
              `Ya existe un cliente con el RNC/Cédula "${nuevoRnc.toFormatted()}"`,
            );
          }
        }
      }
    }

    const actualizado = cliente.withUpdatedData({
      nombre: dto.nombre,
      rncCedula: nuevoRnc,
      direccion: dto.direccion,
    });

    return this.clienteRepo.save(actualizado);
  }
}
