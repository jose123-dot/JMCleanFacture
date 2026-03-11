import {
  Inject,
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { UpdateProductoDto } from '../dtos/update-producto.dto';
import { Producto } from '../../domain/entities/producto.entity';
import { IProductoRepository, PRODUCTO_REPOSITORY } from '../../domain/ports/producto.repository.port';
import { ICategoriaRepository, CATEGORIA_REPOSITORY } from '../../domain/ports/categoria.repository.port';
import { Money } from '@shared/domain/value-objects/money.value-object';

@Injectable()
export class UpdateProductoUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly productoRepo: IProductoRepository,
    @Inject(CATEGORIA_REPOSITORY)
    private readonly categoriaRepo: ICategoriaRepository,
  ) {}

  async execute(id: number, dto: UpdateProductoDto): Promise<Producto> {
    const producto = await this.productoRepo.findById(id);
    if (!producto) throw new NotFoundException(`Producto con id ${id} no encontrado`);

    const nuevoPrecio = dto.precioVenta ? Money.of(dto.precioVenta) : producto.precioVenta;
    const nuevoCosto = dto.costo ? Money.of(dto.costo) : producto.costo;

    if (nuevoCosto.greaterThan(nuevoPrecio)) {
      throw new BadRequestException('El costo no puede ser mayor al precio de venta');
    }

    if (dto.nombre && dto.nombre !== producto.nombre) {
      const taken = await this.productoRepo.existsByNombre(dto.nombre, id);
      if (taken) {
        throw new ConflictException(`Ya existe otro producto con el nombre "${dto.nombre}"`);
      }
    }

    if (dto.categoriaId !== undefined && dto.categoriaId !== producto.categoriaId) {
      const categoria = await this.categoriaRepo.findById(dto.categoriaId);
      if (!categoria) {
        throw new NotFoundException(`Categoría con id ${dto.categoriaId} no encontrada`);
      }
    }

    const actualizado = producto.withUpdatedData({
      nombre: dto.nombre,
      categoriaId: dto.categoriaId,
      precioVenta: dto.precioVenta ? Money.of(dto.precioVenta) : undefined,
      costo: dto.costo ? Money.of(dto.costo) : undefined,
      stockMinimo: dto.stockMinimo,
    });

    return this.productoRepo.save(actualizado);
  }
}
