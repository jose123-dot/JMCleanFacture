import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '@modules/seguridad/infrastructure/guards/jwt-auth.guard';
import { AbrirCajaUseCase } from '../../application/use-cases/abrir-caja.use-case';
import { CerrarCajaUseCase } from '../../application/use-cases/cerrar-caja.use-case';
import { RegistrarMovimientoUseCase } from '../../application/use-cases/registrar-movimiento.use-case';
import { AbrirCajaDto } from '../../application/dtos/abrir-caja.dto';
import { CerrarCajaDto } from '../../application/dtos/cerrar-caja.dto';
import { RegistrarMovimientoCajaDto } from '../../application/dtos/registrar-movimiento-caja.dto';
import { ICajaRepository, CAJA_REPOSITORY } from '../../domain/ports/caja.repository.port';
import {
  IMovimientoCajaRepository,
  MOVIMIENTO_CAJA_REPOSITORY,
} from '../../domain/ports/movimiento-caja.repository.port';
import { Inject } from '@nestjs/common';

@ApiTags('Caja Chica')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('caja')
export class CajaController {
  constructor(
    private readonly abrirCajaUseCase: AbrirCajaUseCase,
    private readonly cerrarCajaUseCase: CerrarCajaUseCase,
    private readonly registrarMovimientoUseCase: RegistrarMovimientoUseCase,
    @Inject(CAJA_REPOSITORY)
    private readonly cajaRepo: ICajaRepository,
    @Inject(MOVIMIENTO_CAJA_REPOSITORY)
    private readonly movimientoRepo: IMovimientoCajaRepository,
  ) {}

  @ApiOperation({ summary: 'Listar todas las cajas' })
  @Get()
  findAll() {
    return this.cajaRepo.findAll();
  }

  @ApiOperation({ summary: 'Ver caja actualmente abierta' })
  @Get('abierta')
  findAbierta() {
    return this.cajaRepo.findCajaAbierta();
  }

  @ApiOperation({ summary: 'Ver detalle de una caja' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.cajaRepo.findById(id);
  }

  @ApiOperation({ summary: 'Ver movimientos de una caja' })
  @Get(':id/movimientos')
  movimientos(@Param('id', ParseIntPipe) id: number) {
    return this.movimientoRepo.findByCajaId(id);
  }

  @ApiOperation({ summary: 'Abrir una nueva caja' })
  @Post('abrir')
  abrir(
    @Body() dto: AbrirCajaDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.abrirCajaUseCase.execute(dto, req.user.id);
  }

  @ApiOperation({ summary: 'Registrar un movimiento (INGRESO o EGRESO) en una caja abierta' })
  @Post(':id/movimiento')
  registrarMovimiento(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RegistrarMovimientoCajaDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.registrarMovimientoUseCase.execute(id, dto, req.user.id);
  }

  @ApiOperation({
    summary:
      'Cerrar caja. Calcula monto esperado, compara con físico y registra la diferencia.',
  })
  @Patch(':id/cerrar')
  cerrar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CerrarCajaDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.cerrarCajaUseCase.execute(id, dto, req.user.id);
  }
}
