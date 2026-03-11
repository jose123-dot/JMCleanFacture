import { Inject, Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { UpdateCategoriaDto } from '../dtos/update-categoria.dto';
import { Categoria } from '../../domain/entities/categoria.entity';
import { ICategoriaRepository, CATEGORIA_REPOSITORY } from '../../domain/ports/categoria.repository.port';

@Injectable()
export class UpdateCategoriaUseCase {
  constructor(
    @Inject(CATEGORIA_REPOSITORY)
    private readonly categoriaRepo: ICategoriaRepository,
  ) {}

  async execute(id: number, dto: UpdateCategoriaDto): Promise<Categoria> {
    const categoria = await this.categoriaRepo.findById(id);
    if (!categoria) throw new NotFoundException(`Categoría con id ${id} no encontrada`);

    const taken = await this.categoriaRepo.existsByNombre(dto.nombre, id);
    if (taken) {
      throw new ConflictException(`Ya existe otra categoría con el nombre "${dto.nombre}"`);
    }

    const actualizada = categoria.withUpdatedNombre(dto.nombre);
    return this.categoriaRepo.save(actualizada);
  }
}
