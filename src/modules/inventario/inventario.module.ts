import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// ORM entities
import { ProductoOrmEntity } from './infrastructure/persistence/orm-entities/producto.orm-entity';
import { CategoriaOrmEntity } from './infrastructure/persistence/orm-entities/categoria.orm-entity';
import { MovimientoInventarioOrmEntity } from './infrastructure/persistence/orm-entities/movimiento-inventario.orm-entity';

// Repositories
import { ProductoRepository } from './infrastructure/persistence/repositories/producto.repository';
import { MovimientoInventarioRepository } from './infrastructure/persistence/repositories/movimiento-inventario.repository';
import { CategoriaRepository } from './infrastructure/persistence/repositories/categoria.repository';

// Ports (DI tokens)
import { PRODUCTO_REPOSITORY } from './domain/ports/producto.repository.port';
import { MOVIMIENTO_INVENTARIO_REPOSITORY } from './domain/ports/movimiento-inventario.repository.port';
import { CATEGORIA_REPOSITORY } from './domain/ports/categoria.repository.port';

// Use cases
import { CreateProductoUseCase } from './application/use-cases/create-producto.use-case';
import { UpdateProductoUseCase } from './application/use-cases/update-producto.use-case';
import { DeleteProductoUseCase } from './application/use-cases/delete-producto.use-case';
import { CreateCategoriaUseCase } from './application/use-cases/create-categoria.use-case';
import { UpdateCategoriaUseCase } from './application/use-cases/update-categoria.use-case';
import { RegistrarEntradaUseCase } from './application/use-cases/registrar-entrada.use-case';
import { AjustarStockUseCase } from './application/use-cases/ajustar-stock.use-case';

// Controllers
import { ProductosController } from './infrastructure/controllers/productos.controller';
import { CategoriasController } from './infrastructure/controllers/categorias.controller';
import { MovimientosController } from './infrastructure/controllers/movimientos.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductoOrmEntity,
      CategoriaOrmEntity,
      MovimientoInventarioOrmEntity,
    ]),
  ],
  providers: [
    { provide: PRODUCTO_REPOSITORY, useClass: ProductoRepository },
    { provide: MOVIMIENTO_INVENTARIO_REPOSITORY, useClass: MovimientoInventarioRepository },
    { provide: CATEGORIA_REPOSITORY, useClass: CategoriaRepository },
    CreateProductoUseCase,
    UpdateProductoUseCase,
    DeleteProductoUseCase,
    CreateCategoriaUseCase,
    UpdateCategoriaUseCase,
    RegistrarEntradaUseCase,
    AjustarStockUseCase,
  ],
  controllers: [ProductosController, CategoriasController, MovimientosController],
  exports: [PRODUCTO_REPOSITORY, MOVIMIENTO_INVENTARIO_REPOSITORY, CATEGORIA_REPOSITORY],
})
export class InventarioModule {}
