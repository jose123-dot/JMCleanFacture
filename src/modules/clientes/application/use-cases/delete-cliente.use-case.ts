import { Inject, Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { IClienteRepository, CLIENTE_REPOSITORY } from '../../domain/ports/cliente.repository.port';

@Injectable()
export class DeleteClienteUseCase {
  constructor(
    @Inject(CLIENTE_REPOSITORY)
    private readonly clienteRepo: IClienteRepository,
  ) {}

  async execute(id: number): Promise<void> {
    const cliente = await this.clienteRepo.findById(id);
    if (!cliente) {
      throw new NotFoundException(`Cliente con id ${id} no encontrado`);
    }

    const tieneFacturas = await this.clienteRepo.hasFacturas(id);
    if (tieneFacturas) {
      throw new ConflictException(
        `No se puede eliminar el cliente "${cliente.nombre}" porque tiene facturas registradas`,
      );
    }

    await this.clienteRepo.delete(id);
  }
}
