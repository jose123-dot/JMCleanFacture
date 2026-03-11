import { Inject, Injectable, ConflictException, BadRequestException } from '@nestjs/common';
import { CreateClienteDto } from '../dtos/create-cliente.dto';
import { Cliente } from '../../domain/entities/cliente.entity';
import { IClienteRepository, CLIENTE_REPOSITORY } from '../../domain/ports/cliente.repository.port';
import { RncCedula } from '@shared/domain/value-objects/rnc-cedula.value-object';

@Injectable()
export class CreateClienteUseCase {
  constructor(
    @Inject(CLIENTE_REPOSITORY)
    private readonly clienteRepo: IClienteRepository,
  ) {}

  async execute(dto: CreateClienteDto): Promise<Cliente> {
    let rncCedula: RncCedula | null = null;

    if (dto.rncCedula) {
      try {
        rncCedula = RncCedula.of(dto.rncCedula);
      } catch (e: any) {
        throw new BadRequestException(e.message);
      }

      const existing = await this.clienteRepo.findByRncCedula(rncCedula.toString());
      if (existing) {
        throw new ConflictException(
          `Ya existe un cliente con el RNC/Cédula "${rncCedula.toFormatted()}"`,
        );
      }
    }

    const cliente = Cliente.create({
      id: 0,
      nombre: dto.nombre,
      rncCedula,
      direccion: dto.direccion ?? null,
    });

    return this.clienteRepo.save(cliente);
  }
}
