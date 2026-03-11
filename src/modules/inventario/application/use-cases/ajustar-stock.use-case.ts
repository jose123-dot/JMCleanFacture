import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AjustarStockDto } from '../dtos/ajustar-stock.dto';
import { IProductoRepository, PRODUCTO_REPOSITORY } from '../../domain/ports/producto.repository.port';
import { IMovimientoInventarioRepository, MOVIMIENTO_INVENTARIO_REPOSITORY } from '../../domain/ports/movimiento-inventario.repository.port';
import { MovimientoInventario, TipoMovimiento } from '../../domain/entities/movimiento-inventario.entity';
import { Producto } from '../../domain/entities/producto.entity';

export interface AjusteResult {
  movimiento: MovimientoInventario | null; // null when no delta
  producto: Producto;
}

@Injectable()
export class AjustarStockUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly productoRepo: IProductoRepository,
    @Inject(MOVIMIENTO_INVENTARIO_REPOSITORY)
    private readonly movimientoRepo: IMovimientoInventarioRepository,
    private readonly dataSource: DataSource,
  ) {}

  async execute(dto: AjustarStockDto, usuarioId: number): Promise<AjusteResult> {
    const producto = await this.productoRepo.findById(dto.productoId);
    if (!producto) {
      throw new NotFoundException(`Producto con id ${dto.productoId} no encontrado`);
    }

    const delta = dto.nuevoStock - producto.stockActual;

    if (delta === 0) {
      return { movimiento: null, producto };
    }

    const tipo: TipoMovimiento = delta > 0 ? 'Entrada' : 'Salida';
    const cantidad = Math.abs(delta);

    const productoAjustado = producto.withStockAjustado(dto.nuevoStock);
    const movimiento = MovimientoInventario.porAjuste(
      dto.productoId,
      cantidad,
      tipo,
      dto.motivo,
      usuarioId,
    );

    return this.dataSource.transaction(async () => {
      const savedProducto = await this.productoRepo.save(productoAjustado);
      const savedMovimiento = await this.movimientoRepo.save(movimiento);
      return { movimiento: savedMovimiento, producto: savedProducto };
    });
  }
}
