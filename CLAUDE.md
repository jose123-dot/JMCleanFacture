# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

- **Runtime/Framework**: NestJS 10 + TypeScript (strict mode)
- **ORM**: TypeORM 0.3 with `autoLoadEntities: true`
- **Database**: MySQL (via `mysql2`)
- **Money arithmetic**: `decimal.js` — never use native floats for money
- **Validation**: `class-validator` + `class-transformer` via global `ValidationPipe`
- **Auth**: JWT via `@nestjs/jwt` + `passport-jwt`

## Commands

```bash
# Install dependencies
npm install

# Development (watch mode)
npm run start:dev

# Build for production
npm run build

# Run tests
npm test

# Run a single test file
npx jest src/modules/nomina/domain/services/nomina-rd.domain-service.spec.ts

# Generate a TypeORM migration (after changing ORM entities)
npm run migration:generate -- src/database/migrations/MigrationName

# Run pending migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

Copy `.env.example` to `.env` and fill in DB credentials before running.

## Architecture — Hexagonal / Clean Architecture

Each module follows a strict three-layer structure:

```
src/modules/<module>/
├── domain/
│   ├── entities/       # Pure TypeScript classes — NO @Entity decorators
│   ├── ports/          # Repository interfaces (IXxxRepository) + Symbol tokens
│   └── services/       # Domain services (pure business logic)
├── application/
│   ├── use-cases/      # One class per use case; receives ports via @Inject(Symbol)
│   └── dtos/           # class-validator DTOs for input
└── infrastructure/
    └── persistence/
        ├── orm-entities/   # TypeORM @Entity classes (strings for decimals)
        ├── mappers/        # ORM ↔ Domain translation (static methods)
        └── repositories/   # Implements domain ports using TypeORM Repository<T>
```

### Key rules

- **Domain entities are immutable** — all properties are `readonly`. State changes return a new instance (e.g., `producto.withStockDescontado(n)`).
- **Decimal columns are stored as `string`** in ORM entities and converted via `Money.of()` in mappers. Never store/compare them as `number`.
- **Port symbols** (e.g., `PRODUCTO_REPOSITORY`) are used as NestJS DI tokens. Always inject with `@Inject(SYMBOL)` and type with the interface.
- **`synchronize: true`** is on in non-production only. Use migrations for schema changes in production.

## Critical Business Logic

### Facturación (`CreateInvoiceUseCase`)

Located at `src/modules/facturacion/application/use-cases/create-invoice.use-case.ts`.

The flow runs inside a **single `DataSource.transaction()`**:
1. Load all products in parallel.
2. Call `producto.withStockDescontado(cantidad)` — throws `Error` if stock is insufficient.
3. Build `Factura` aggregate (calculates 18% ITBIS automatically).
4. Persist: save invoice + update product stocks + insert `movimientos_inventario` records atomically.

### Nómina RD (`NominaRdDomainService`)

Located at `src/modules/nomina/domain/services/nomina-rd.domain-service.ts`.

Pure domain service with no NestJS dependencies:
- **AFP**: 2.87% of quincenal salary (Ley 87-01)
- **SFS**: 3.04% of quincenal salary (Ley 87-01)
- **ISR**: Annual scale divided by 24 quincenas (verify DGII table annually)

`ProcessNominaUseCase` calls this service per employee and persists one `Nomina` with all `NominaDetalle` rows (one per concept per employee).

## Auth module

Located at `src/modules/seguridad/`.

### Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | — | Crea usuario. Valida username único, password seguro (mayús+minús+número ≥8 chars). |
| `POST` | `/api/v1/auth/login` | — | Retorna `{ accessToken, expiresIn, user }`. |
| `GET` | `/api/v1/auth/me` | Bearer JWT | Retorna `{ id, username }` del token. |

### Flow

`LoginUseCase` → busca usuario por username → verifica `usuario.isActive()` → `IPasswordHasher.compare()` → firma JWT con `{ sub, username }`.

`JwtStrategy.validate()` convierte el payload en `{ id, username }` que queda en `req.user` para todos los controladores protegidos.

### Ports

- `USUARIO_REPOSITORY` → `UsuarioRepository` (TypeORM)
- `PASSWORD_HASHER` → `BcryptPasswordService` (bcryptjs, 10 salt rounds)

### Protecting endpoints

```typescript
@UseGuards(JwtAuthGuard)          // en el controlador o por ruta
@Req() req: { user: { id: number; username: string } }
```

## Clientes module

CRUD completo en `src/modules/clientes/`. Protegido con `JwtAuthGuard`.

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/clientes?search=x` | Lista todos; filtra por nombre o RNC/Cédula. |
| `GET` | `/api/v1/clientes/:id` | Detalle de un cliente. |
| `POST` | `/api/v1/clientes` | Crea cliente. Valida unicidad de RNC/Cédula. |
| `PATCH` | `/api/v1/clientes/:id` | Actualiza parcialmente. |
| `DELETE` | `/api/v1/clientes/:id` | Elimina. Devuelve `409` si tiene facturas. |

`DeleteClienteUseCase` consulta `SELECT COUNT(*) FROM facturas WHERE cliente_id = ?` (raw query para evitar dependencia circular con el módulo de Facturación).

## Inventario module (Productos, Categorías, Movimientos)

Located at `src/modules/inventario/`. Tres controladores, todos con `JwtAuthGuard`.

### Categorías
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/categorias` | Lista todas, ordenadas por nombre. |
| `GET` | `/api/v1/categorias/:id` | Detalle. |
| `POST` | `/api/v1/categorias` | Crea. Valida nombre único. |
| `PATCH` | `/api/v1/categorias/:id` | Actualiza nombre. |
| `DELETE` | `/api/v1/categorias/:id` | Elimina. `409` si tiene productos. |

### Productos
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/productos?search=x&categoriaId=y` | Lista con filtros opcionales. |
| `GET` | `/api/v1/productos/bajo-stock` | Productos donde `stock_actual <= stock_minimo`. Declarado ANTES de `/:id`. |
| `GET` | `/api/v1/productos/:id` | Detalle (incluye `categoriaNombre` del join). |
| `POST` | `/api/v1/productos` | Crea. Valida nombre único, costo ≤ precio, categoría existente. |
| `PATCH` | `/api/v1/productos/:id` | Actualiza datos maestros. **No modifica `stockActual`** — usar endpoints de inventario. |
| `DELETE` | `/api/v1/productos/:id` | `409` si tiene facturas o movimientos. |

### Movimientos de inventario
| Method | Path | Description |
|---|---|---|
| `POST` | `/api/v1/inventario/entrada` | Registra entrada de stock. Atómico: actualiza stock + crea movimiento. |
| `POST` | `/api/v1/inventario/ajuste` | Fija stock absoluto. Calcula delta y registra `Entrada` o `Salida`. |
| `GET` | `/api/v1/inventario/movimientos?productoId&tipo&desde&hasta` | Lista movimientos con filtros. |
| `GET` | `/api/v1/inventario/movimientos/producto/:productoId` | Historial de un producto. |

#### `RegistrarEntradaUseCase` / `AjustarStockUseCase`
Ambos usan `DataSource.transaction()`. La única forma de cambiar `stockActual` en producción es a través de estos use cases o `CreateInvoiceUseCase` (ventas). Nunca modificar el stock directamente desde un controller.

`Producto` expone tres mutadores de stock, todos devuelven nueva instancia:
- `withStockDescontado(n)` — lanza si no hay stock suficiente
- `withStockEntrada(n)` — suma al stock
- `withStockAjustado(n)` — fija valor absoluto (n ≥ 0)

## Proveedores module

CRUD completo en `src/modules/proveedores/`. Protegido con `JwtAuthGuard`.

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/proveedores?search=x` | Lista todos; filtra por nombre_empresa o RNC/Cédula. |
| `GET` | `/api/v1/proveedores/:id` | Detalle de un proveedor. |
| `POST` | `/api/v1/proveedores` | Crea proveedor. Valida unicidad de RNC/Cédula. |
| `PATCH` | `/api/v1/proveedores/:id` | Actualiza parcialmente. |
| `DELETE` | `/api/v1/proveedores/:id` | Elimina (hard delete, sin restricciones FK en schema actual). |

## Nómina module (Empleados, Departamentos, Cargos, Conceptos Salariales, Nóminas)

Located at `src/modules/nomina/`. Cinco controladores, todos con `JwtAuthGuard`.

### Departamentos
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/departamentos` | Lista todos ordenados por nombre. |
| `GET` | `/api/v1/departamentos/:id` | Detalle. |
| `POST` | `/api/v1/departamentos` | Crea. Valida nombre único. |
| `PATCH` | `/api/v1/departamentos/:id` | Actualiza nombre. |
| `DELETE` | `/api/v1/departamentos/:id` | `409` si tiene empleados asignados. |

### Cargos
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/cargos` | Lista todos ordenados por nombre. |
| `GET` | `/api/v1/cargos/:id` | Detalle. |
| `POST` | `/api/v1/cargos` | Crea. `salarioBase` se extrae del cargo al crear un empleado. |
| `PATCH` | `/api/v1/cargos/:id` | Actualiza nombre o salarioBase. |
| `DELETE` | `/api/v1/cargos/:id` | `409` si tiene empleados asignados. |

### Conceptos Salariales
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/conceptos-salariales` | Lista todos. |
| `GET` | `/api/v1/conceptos-salariales/:id` | Detalle. |
| `POST` | `/api/v1/conceptos-salariales` | Crea con `montoFijo` XOR `porcentaje` (nunca ambos). |
| `PATCH` | `/api/v1/conceptos-salariales/:id` | Actualiza. |
| `DELETE` | `/api/v1/conceptos-salariales/:id` | Hard delete. |

### Empleados
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/empleados?search=&departamentoId=&cargoId=&estado=` | Lista con filtros opcionales. |
| `GET` | `/api/v1/empleados/:id` | Detalle (incluye `cargoNombre`, `departamentoNombre`). |
| `POST` | `/api/v1/empleados` | Crea. Cédula validada (formato RD), salario del cargo, cedula unique. |
| `PATCH` | `/api/v1/empleados/:id` | Actualiza datos; si cambia `cargoId`, actualiza `salarioBase`. |
| `PATCH` | `/api/v1/empleados/:id/estado` | Activa o inactiva. Reglas en dominio (`darDeBaja`/`reactivar`). |
| `DELETE` | `/api/v1/empleados/:id` | `409` si tiene nóminas; en su lugar usar PATCH estado. |

### Nóminas
| Method | Path | Description |
|---|---|---|
| `POST` | `/api/v1/nominas/procesar` | Procesa nómina quincenal: AFP + SFS + ISR + conceptosExtras opcionales. |
| `GET` | `/api/v1/nominas` | Lista nóminas procesadas. |
| `GET` | `/api/v1/nominas/:id` | Detalle de una nómina. |
| `GET` | `/api/v1/nominas/:id/reporte` | Reporte agrupado por empleado con totales de ingresos/deducciones/neto. |

#### Conceptos extra en nómina
El `ProcessNominaDto` acepta `conceptoExtrasIds?: number[]`. Los conceptos se buscan en `conceptos_salariales` y se aplican con `ConceptoSalarial.aplicar(salarioBruto)` (monto fijo XOR porcentaje).

#### Cross-module FK checks (raw SQL)
- `hasEmpleados(id)` en Departamento/Cargo → `SELECT COUNT(*) FROM empleados WHERE departamento_id/cargo_id = ?`
- `hasNominas(id)` en Empleado → `SELECT COUNT(*) FROM nomina_detalle WHERE empleado_id = ?`

## Shared utilities

- `src/shared/domain/entity.base.ts` — base class for domain entities (holds `id`, `equals()`).
- `src/shared/domain/value-objects/money.value-object.ts` — immutable `Money` wrapping `decimal.js`. Use `.percentage()`, `.add()`, `.multiply()` for all calculations.
- `src/shared/domain/value-objects/rnc-cedula.value-object.ts` — valida y clasifica RNC (9 dígitos, `PersonaJuridica`) y Cédula (11 dígitos, `PersonaFisica`). Use `RncCedula.tryOf(raw)` para campos opcionales; `RncCedula.of(raw)` lanza `Error` si el formato es inválido.
- `src/shared/infrastructure/database/base.orm-entity.ts` — ORM base with `createdAt`/`updatedAt` audit columns.

## Path aliases (tsconfig)

| Alias | Maps to |
|---|---|
| `@shared/*` | `src/shared/*` |
| `@modules/*` | `src/modules/*` |
