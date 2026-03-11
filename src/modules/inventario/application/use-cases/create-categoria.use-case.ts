import { Inject, Injectable, ConflictException } from '@nestjs/common';
import { CreateCategoriaDto } from '../dtos/create-categoria.dto';
import { Categoria } from '../../domain/entities/categoria.entity';
import { ICategoriaRepository, CATEGORIA_REPOSITORY } from '../../domain/ports/categoria.repository.port';

@Injectable()
export class CreateCategoriaUseCase {
  constructor(
    @Inject(CATEGORIA_REPOSITORY)
    private readonly categoriaRepo: ICategoriaRepository,
  ) {}

  async execute(dto: CreateCategoriaDto): Promise<Categoria> {
    const exists = await this.categoriaRepo.existsByNombre(dto.nombre);
    if (exists) {
      throw new ConflictException(`Ya existe una categoría con el nombre "${dto.nombre}"`);
    }

    const categoria = Categoria.create({ id: 0, nombre: dto.nombre });
    return this.categoriaRepo.save(categoria);
  }
}
