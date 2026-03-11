import { Inject, Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { IProductoRepository, PRODUCTO_REPOSITORY } from '../../domain/ports/producto.repository.port';

@Injectable()
export class DeleteProductoUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly productoRepo: IProductoRepository,
  ) {}

  async execute(id: number): Promise<void> {
    const producto = await this.productoRepo.findById(id);
    if (!producto) throw new NotFoundException(`Producto con id ${id} no encontrado`);

    const estaEnUso = await this.productoRepo.isUsedInFacturasOrMovimientos(id);
    if (estaEnUso) {
      throw new ConflictException(
        `No se puede eliminar "${producto.nombre}": tiene facturas o movimientos de inventario registrados`,
      );
    }

    await this.productoRepo.delete(id);
  }
}
