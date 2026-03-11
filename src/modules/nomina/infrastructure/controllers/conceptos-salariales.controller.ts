import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus,
  Inject, NotFoundException, Param, ParseIntPipe, Patch, Post, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@modules/seguridad/infrastructure/guards/jwt-auth.guard';
import {
  CreateConceptoSalarialDto,
  UpdateConceptoSalarialDto,
} from '../../application/dtos/concepto-salarial.dto';
import {
  CreateConceptoSalarialUseCase,
  UpdateConceptoSalarialUseCase,
} from '../../application/use-cases/conceptos-salariales.use-cases';
import {
  IConceptoSalarialRepository,
  CONCEPTO_SALARIAL_REPOSITORY,
} from '../../domain/ports/concepto-salarial.repository.port';

@ApiTags('Nómina — Conceptos Salariales')
@ApiBearerAuth()
@Controller('conceptos-salariales')
@UseGuards(JwtAuthGuard)
export class ConceptosSalarialesController {
  constructor(
    private readonly createUC: CreateConceptoSalarialUseCase,
    private readonly updateUC: UpdateConceptoSalarialUseCase,
    @Inject(CONCEPTO_SALARIAL_REPOSITORY)
    private readonly repo: IConceptoSalarialRepository,
  ) {}

  @Get()
  findAll() {
    return this.repo.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const concepto = await this.repo.findById(id);
    if (!concepto) throw new NotFoundException(`Concepto con id ${id} no encontrado`);
    return concepto;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateConceptoSalarialDto) {
    return this.createUC.execute(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateConceptoSalarialDto) {
    return this.updateUC.execute(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    const concepto = await this.repo.findById(id);
    if (!concepto) throw new NotFoundException(`Concepto con id ${id} no encontrado`);
    await this.repo.delete(id);
  }
}
