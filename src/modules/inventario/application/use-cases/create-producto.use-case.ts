import {
  Inject,
  Injectable,
  ConflictException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { CreateProductoDto } from '../dtos/create-producto.dto';
import { Producto } from '../../domain/entities/producto.entity';
import { IProductoRepository, PRODUCTO_REPOSITORY } from '../../domain/ports/producto.repository.port';
import { ICategoriaRepository, CATEGORIA_REPOSITORY } from '../../domain/ports/categoria.repository.port';
import { Money } from '@shared/domain/value-objects/money.value-object';

@Injectable()
export class CreateProductoUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly productoRepo: IProductoRepository,
    @Inject(CATEGORIA_REPOSITORY)
    private readonly categoriaRepo: ICategoriaRepository,
  ) {}

  async execute(dto: CreateProductoDto): Promise<Producto> {
    if (Money.of(dto.costo).greaterThan(Money.of(dto.precioVenta))) {
      throw new BadRequestException('El costo no puede ser mayor al precio de venta');
    }

    const nombreTaken = await this.productoRepo.existsByNombre(dto.nombre);
    if (nombreTaken) {
      throw new ConflictException(`Ya existe un producto con el nombre "${dto.nombre}"`);
    }

    if (dto.categoriaId) {
      const categoria = await this.categoriaRepo.findById(dto.categoriaId);
      if (!categoria) {
        throw new NotFoundException(`Categoría con id ${dto.categoriaId} no encontrada`);
      }
    }

    const producto = Producto.create({
      id: 0,
      nombre: dto.nombre,
      categoriaId: dto.categoriaId ?? null,
      categoriaNombre: null,
      precioVenta: Money.of(dto.precioVenta),
      costo: Money.of(dto.costo),
      stockActual: dto.stockInicial ?? 0,
      stockMinimo: dto.stockMinimo ?? 5,
    });

    return this.productoRepo.save(producto);
  }
}
