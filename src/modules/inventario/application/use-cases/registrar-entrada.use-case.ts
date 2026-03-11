import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { RegistrarEntradaDto } from '../dtos/registrar-entrada.dto';
import { IProductoRepository, PRODUCTO_REPOSITORY } from '../../domain/ports/producto.repository.port';
import { IMovimientoInventarioRepository, MOVIMIENTO_INVENTARIO_REPOSITORY } from '../../domain/ports/movimiento-inventario.repository.port';
import { MovimientoInventario } from '../../domain/entities/movimiento-inventario.entity';
import { Producto } from '../../domain/entities/producto.entity';

export interface EntradaResult {
  movimiento: MovimientoInventario;
  producto: Producto;
}

@Injectable()
export class RegistrarEntradaUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly productoRepo: IProductoRepository,
    @Inject(MOVIMIENTO_INVENTARIO_REPOSITORY)
    private readonly movimientoRepo: IMovimientoInventarioRepository,
    private readonly dataSource: DataSource,
  ) {}

  async execute(dto: RegistrarEntradaDto, usuarioId: number): Promise<EntradaResult> {
    const producto = await this.productoRepo.findById(dto.productoId);
    if (!producto) {
      throw new NotFoundException(`Producto con id ${dto.productoId} no encontrado`);
    }

    const productoActualizado = producto.withStockEntrada(dto.cantidad);
    const movimiento = MovimientoInventario.porEntrada(
      dto.productoId,
      dto.cantidad,
      dto.motivo ?? 'Compra',
      usuarioId,
    );

    return this.dataSource.transaction(async () => {
      const savedProducto = await this.productoRepo.save(productoActualizado);
      const savedMovimiento = await this.movimientoRepo.save(movimiento);
      return { movimiento: savedMovimiento, producto: savedProducto };
    });
  }
}
