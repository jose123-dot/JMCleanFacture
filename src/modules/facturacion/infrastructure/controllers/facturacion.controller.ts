import {
  Body,
  Controller,
  Get,
  Inject,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CreateInvoiceUseCase } from '../../application/use-cases/create-invoice.use-case';
import { CreateInvoiceDto } from '../../application/dtos/create-invoice.dto';
import {
  IFacturaRepository,
  FACTURA_REPOSITORY,
} from '../../domain/ports/factura.repository.port';
import {
  IProductoRepository,
  PRODUCTO_REPOSITORY,
} from '@modules/inventario/domain/ports/producto.repository.port';
import { Factura } from '../../domain/entities/factura.entity';
import { FacturaDetalle } from '../../domain/entities/factura-detalle.entity';
import { JwtAuthGuard } from '@modules/seguridad/infrastructure/guards/jwt-auth.guard';

@ApiTags('Facturación')
@ApiBearerAuth()
@Controller('facturas')
@UseGuards(JwtAuthGuard)
export class FacturacionController {
  constructor(
    private readonly createInvoice: CreateInvoiceUseCase,
    @Inject(FACTURA_REPOSITORY)
    private readonly facturaRepo: IFacturaRepository,
    @Inject(PRODUCTO_REPOSITORY)
    private readonly productoRepo: IProductoRepository
  ) {}

  /** POST /facturas — Creates an invoice atomically. */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateInvoiceDto, @Req() req: { user: { id: number } }) {
    return this.createInvoice.execute(dto, req.user.id);
  }

  /** GET /facturas — List all invoices. */
  @Get()
  async findAll() {
    const facturas = await this.facturaRepo.findAll();
    return Promise.all(
      facturas.map((f) => this.enrichFacturaWithProductoNombre(f))
    );
  }

  /** GET /facturas/:id — Get one invoice with details. */
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const factura = await this.facturaRepo.findById(id);
    if (!factura) throw new NotFoundException(`Factura #${id} no encontrada`);
    return this.enrichFacturaWithProductoNombre(factura);
  }

  private async enrichFacturaWithProductoNombre(factura: Factura) {
    const productoIdsSet = new Set<number>(
      (factura.detalles ?? []).map((d: FacturaDetalle) => d.productoId)
    );
    const productoIds: number[] = Array.from(productoIdsSet.values());
    const productos = await Promise.all(
      productoIds.map((id: number) => this.productoRepo.findById(id))
    );
    const map = new Map<number, { id: number; nombre: string }>();
    productos.forEach((p) => {
      if (p) map.set(p.id, { id: p.id, nombre: p.nombre });
    });

    const detalles = (factura.detalles ?? []).map((d: FacturaDetalle) => ({
      id: d.id,
      facturaId: d.facturaId,
      productoId: d.productoId,
      productoNombre: map.get(d.productoId)?.nombre ?? null,
      cantidad: d.cantidad,
      precioUnitario: d.precioUnitario,
      subtotal: d.subtotal,
    }));

    return {
      id: factura.id,
      fecha: factura.fecha,
      clienteId: factura.clienteId,
      usuarioId: factura.usuarioId,
      ncf: factura.ncf,
      detalles,
      totalItbis: factura.totalItbis,
      totalFactura: factura.totalFactura,
    };
  }
}
