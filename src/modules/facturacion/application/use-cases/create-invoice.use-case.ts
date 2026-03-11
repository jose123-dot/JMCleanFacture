import { Inject, Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateInvoiceDto } from '../dtos/create-invoice.dto';
import { Factura } from '../../domain/entities/factura.entity';
import { FacturaDetalle } from '../../domain/entities/factura-detalle.entity';
import { IFacturaRepository, FACTURA_REPOSITORY } from '../../domain/ports/factura.repository.port';
import { IProductoRepository, PRODUCTO_REPOSITORY } from '@modules/inventario/domain/ports/producto.repository.port';
import { IMovimientoInventarioRepository, MOVIMIENTO_INVENTARIO_REPOSITORY } from '@modules/inventario/domain/ports/movimiento-inventario.repository.port';
import { MovimientoInventario } from '@modules/inventario/domain/entities/movimiento-inventario.entity';
import { Money } from '@shared/domain/value-objects/money.value-object';
import { Producto } from '@modules/inventario/domain/entities/producto.entity';

@Injectable()
export class CreateInvoiceUseCase {
  constructor(
    @Inject(FACTURA_REPOSITORY)
    private readonly facturaRepo: IFacturaRepository,
    @Inject(PRODUCTO_REPOSITORY)
    private readonly productoRepo: IProductoRepository,
    @Inject(MOVIMIENTO_INVENTARIO_REPOSITORY)
    private readonly movimientoRepo: IMovimientoInventarioRepository,
    private readonly dataSource: DataSource,
  ) {}

  async execute(dto: CreateInvoiceDto, usuarioId: number): Promise<Factura> {
    // 1. Load all products upfront (single query)
    const productIds = dto.items.map((i) => i.productoId);
    const productos = await this.loadProductos(productIds);

    // 2. Validate stock for every item (domain logic, no side-effects yet)
    const detalles: FacturaDetalle[] = [];
    const productosActualizados: Producto[] = [];
    const movimientos: MovimientoInventario[] = [];

    for (const item of dto.items) {
      const producto = productos.get(item.productoId);
      if (!producto) {
        throw new NotFoundException(`Producto con id ${item.productoId} no encontrado`);
      }
      // Domain method throws if stock is insufficient
      const productoActualizado = producto.withStockDescontado(item.cantidad);

      detalles.push(
        FacturaDetalle.create({
          id: 0,
          facturaId: 0,
          productoId: item.productoId,
          cantidad: item.cantidad,
          precioUnitario: Money.of(producto.precioVenta.toNumber()),
        }),
      );
      productosActualizados.push(productoActualizado);
      movimientos.push(
        MovimientoInventario.porVenta(item.productoId, item.cantidad, usuarioId),
      );
    }

    // 3. Build the invoice aggregate
    const factura = Factura.create({
      fecha: new Date(),
      clienteId: dto.clienteId,
      usuarioId,
      ncf: dto.ncf ?? null,
      detalles,
    });

    // 4. Persist everything in a single DB transaction
    return this.dataSource.transaction(async () => {
      const savedFactura = await this.facturaRepo.save(factura);
      await this.productoRepo.saveMany(productosActualizados);
      await this.movimientoRepo.saveMany(movimientos);
      return savedFactura;
    });
  }

  private async loadProductos(ids: number[]): Promise<Map<number, Producto>> {
    const map = new Map<number, Producto>();
    await Promise.all(
      ids.map(async (id) => {
        const p = await this.productoRepo.findById(id);
        if (p) map.set(id, p);
      }),
    );
    return map;
  }
}
