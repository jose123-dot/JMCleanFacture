import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@modules/seguridad/infrastructure/guards/jwt-auth.guard';
import { CreateClienteDto } from '../../application/dtos/create-cliente.dto';
import { UpdateClienteDto } from '../../application/dtos/update-cliente.dto';
import { CreateClienteUseCase } from '../../application/use-cases/create-cliente.use-case';
import { UpdateClienteUseCase } from '../../application/use-cases/update-cliente.use-case';
import { DeleteClienteUseCase } from '../../application/use-cases/delete-cliente.use-case';
import { IClienteRepository, CLIENTE_REPOSITORY } from '../../domain/ports/cliente.repository.port';

@ApiTags('Clientes')
@ApiBearerAuth()
@Controller('clientes')
@UseGuards(JwtAuthGuard)
export class ClientesController {
  constructor(
    private readonly createCliente: CreateClienteUseCase,
    private readonly updateCliente: UpdateClienteUseCase,
    private readonly deleteCliente: DeleteClienteUseCase,
    @Inject(CLIENTE_REPOSITORY)
    private readonly clienteRepo: IClienteRepository,
  ) {}

  /**
   * GET /clientes?search=nombre_o_rnc
   */
  @Get()
  findAll(@Query('search') search?: string) {
    return this.clienteRepo.findAll(search ? { search } : undefined);
  }

  /**
   * GET /clientes/:id
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.clienteRepo.findById(id);
  }

  /**
   * POST /clientes
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateClienteDto) {
    return this.createCliente.execute(dto);
  }

  /**
   * PATCH /clientes/:id
   */
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateClienteDto) {
    return this.updateCliente.execute(id, dto);
  }

  /**
   * DELETE /clientes/:id
   * Returns 409 Conflict if the client has associated invoices.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.deleteCliente.execute(id);
  }
}
