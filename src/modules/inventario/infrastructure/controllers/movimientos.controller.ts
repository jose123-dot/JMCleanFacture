import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@modules/seguridad/infrastructure/guards/jwt-auth.guard';
import { RegistrarEntradaDto } from '../../application/dtos/registrar-entrada.dto';
import { AjustarStockDto } from '../../application/dtos/ajustar-stock.dto';
import { RegistrarEntradaUseCase } from '../../application/use-cases/registrar-entrada.use-case';
import { AjustarStockUseCase } from '../../application/use-cases/ajustar-stock.use-case';
import { IMovimientoInventarioRepository, MOVIMIENTO_INVENTARIO_REPOSITORY } from '../../domain/ports/movimiento-inventario.repository.port';
import { TipoMovimiento } from '../../domain/entities/movimiento-inventario.entity';

@ApiTags('Inventario — Movimientos')
@ApiBearerAuth()
@Controller('inventario')
@UseGuards(JwtAuthGuard)
export class MovimientosController {
  constructor(
    private readonly registrarEntrada: RegistrarEntradaUseCase,
    private readonly ajustarStock: AjustarStockUseCase,
    @Inject(MOVIMIENTO_INVENTARIO_REPOSITORY)
    private readonly movimientoRepo: IMovimientoInventarioRepository,
  ) {}

  /**
   * POST /inventario/entrada
   * Records a stock entry (purchase, return) and updates the product stock atomically.
   * Body: { productoId, cantidad, motivo? }
   */
  @Post('entrada')
  @HttpCode(HttpStatus.CREATED)
  entrada(
    @Body() dto: RegistrarEntradaDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.registrarEntrada.execute(dto, req.user.id);
  }

  /**
   * POST /inventario/ajuste
   * Sets the product stock to an absolute value.
   * Records an Entrada or Salida movement for the delta (required for audit trail).
   * Body: { productoId, nuevoStock, motivo }
   */
  @Post('ajuste')
  @HttpCode(HttpStatus.OK)
  ajuste(
    @Body() dto: AjustarStockDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.ajustarStock.execute(dto, req.user.id);
  }

  /**
   * GET /inventario/movimientos?productoId=x&tipo=Entrada|Salida&desde=ISO&hasta=ISO
   */
  @Get('movimientos')
  findMovimientos(
    @Query('productoId') productoId?: string,
    @Query('tipo') tipo?: TipoMovimiento,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    return this.movimientoRepo.findAll({
      productoId: productoId ? parseInt(productoId, 10) : undefined,
      tipo,
      desde: desde ? new Date(desde) : undefined,
      hasta: hasta ? new Date(hasta) : undefined,
    });
  }

  /**
   * GET /inventario/movimientos/producto/:productoId
   */
  @Get('movimientos/producto/:productoId')
  findByProducto(@Param('productoId', ParseIntPipe) productoId: number) {
    return this.movimientoRepo.findByProducto(productoId);
  }
}
