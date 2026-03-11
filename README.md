# JMCleanFacture API

Sistema de **Facturación, Inventario y Nómina** diseñado para empresas en la República Dominicana.
Construido con NestJS + TypeScript siguiendo arquitectura hexagonal (Clean Architecture).

---

## Stack

| Capa                 | Tecnología                              |
| -------------------- | --------------------------------------- |
| Framework            | NestJS 10 + TypeScript (strict)         |
| ORM                  | TypeORM 0.3                             |
| Base de datos        | MySQL 8 (driver `mysql2`)               |
| Aritmética monetaria | `decimal.js`                            |
| Validación           | `class-validator` + `class-transformer` |
| Autenticación        | JWT (`@nestjs/jwt` + `passport-jwt`)    |
| Documentación        | Swagger / OpenAPI (`@nestjs/swagger`)   |

---

## Requisitos previos

- Node.js 20+
- MySQL 8 corriendo localmente (o accesible en red)
- npm 10+

---

## Instalación y configuración

```bash
# 1. Clonar el repositorio
git clone <url-del-repo>
cd JMCleanFacture

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con las credenciales de tu base de datos y JWT secret
```

### Variables de entorno (`.env`)

| Variable         | Descripción                            | Ejemplo                   |
| ---------------- | -------------------------------------- | ------------------------- |
| `PORT`           | Puerto HTTP del servidor               | `3000`                    |
| `NODE_ENV`       | Entorno (`development` / `production`) | `development`             |
| `DB_HOST`        | Host de MySQL                          | `localhost`               |
| `DB_PORT`        | Puerto de MySQL                        | `3306`                    |
| `DB_USER`        | Usuario MySQL                          | `root`                    |
| `DB_PASSWORD`    | Contraseña MySQL                       | `secret`                  |
| `DB_NAME`        | Nombre de la base de datos             | `jm_facture`              |
| `JWT_SECRET`     | Clave secreta para firmar JWT          | `change_me_in_production` |
| `JWT_EXPIRES_IN` | Duración del token                     | `8h`                      |

---

## Comandos

```bash
# Desarrollo (watch mode)
npm run start:dev

# Compilar para producción
npm run build

# Ejecutar en producción
npm run start:prod

# Tests unitarios
npm test

# Test de un archivo específico
npx jest src/modules/nomina/domain/services/nomina-rd.domain-service.spec.ts

# Generar migración TypeORM (después de cambiar entidades ORM)
npm run migration:generate -- src/database/migrations/NombreDeLaMigracion

# Ejecutar migraciones pendientes
npm run migration:run

# Revertir última migración
npm run migration:revert
```

---

## URLs en desarrollo

| Recurso    | URL                            |
| ---------- | ------------------------------ |
| API REST   | `http://localhost:3000/api/v1` |
| Swagger UI | `http://localhost:3000/api`    |

---

## Arquitectura

Cada módulo sigue una estructura hexagonal estricta de tres capas:

```
src/modules/<módulo>/
├── domain/
│   ├── entities/       # Clases TypeScript puras (sin @Entity). Inmutables.
│   ├── ports/          # Interfaces de repositorio + Symbols para DI
│   └── services/       # Servicios de dominio (lógica de negocio pura)
├── application/
│   ├── use-cases/      # Un caso de uso por clase
│   └── dtos/           # DTOs con class-validator
└── infrastructure/
    └── persistence/
        ├── orm-entities/   # @Entity de TypeORM (decimales como string)
        ├── mappers/        # Traducción ORM ↔ Dominio (métodos estáticos)
        └── repositories/   # Implementan los ports usando TypeORM
```

### Reglas clave

- **Entidades de dominio son inmutables** — todas las propiedades son `readonly`. Los cambios de estado devuelven una nueva instancia.
- **Columnas decimales** se almacenan como `string` en ORM y se convierten vía `Money.of()` en los mappers. Nunca se usan floats para dinero.
- **Port symbols** (`PRODUCTO_REPOSITORY`, etc.) se usan como tokens de DI de NestJS.
- **`synchronize: true`** solo en entorno `development`. En producción usar migraciones.

---

## Autenticación

Todos los endpoints excepto `POST /auth/login` y `POST /auth/register` requieren JWT.

```
Authorization: Bearer <token>
```

### Flujo

1. `POST /api/v1/auth/register` → crear usuario.
2. `POST /api/v1/auth/login` → obtener `{ accessToken, expiresIn, user }`.
3. Incluir el token en el header `Authorization` en todas las peticiones posteriores.

---

## Autenticación en Swagger

### Paso 1: Abrir Swagger UI

Inicia el servidor en modo desarrollo:

```bash
npm run start:dev
```

Abre tu navegador en:

```
http://localhost:3000/api
```

---

### Paso 2: Crear un usuario (si no tienes)

1. En Swagger, busca el endpoint **`POST /auth/register`** (sección _Auth_).
2. Haz clic en **"Try it out"**.
3. Rellena el cuerpo (`Request body`):

```json
{
  "username": "admin",
  "password": "Admin123456"
}
```

> **Validaciones de contraseña:**
>
> - Mínimo 8 caracteres
> - Debe incluir mayúsculas (A-Z)
> - Debe incluir minúsculas (a-z)
> - Debe incluir números (0-9)

4. Haz clic en **"Execute"**.
5. Si es exitoso, verás un `201 Created` con el usuario creado.

---

### Paso 3: Obtener el token de acceso

1. Nuevamente en Swagger, busca **`POST /auth/login`** (sección _Auth_).
2. Haz clic en **"Try it out"**.
3. Rellena el cuerpo:

```json
{
  "username": "admin",
  "password": "Admin123456"
}
```

4. Haz clic en **"Execute"**.
5. En la respuesta verás algo como:

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": "8h",
  "user": {
    "id": 1,
    "username": "admin"
  }
}
```

**Copia el valor completo de `accessToken`** (sin comillas).

---

### Paso 4: Añadir el token a Swagger

1. En la parte superior derecha de Swagger UI, verás un botón **`Authorize`** (icono de candado).
2. Haz clic en él.
3. Se abrirá un modal. En el campo **`Bearer` _(or API Key)_**, escribe:

```
Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

> Ej: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

4. Haz clic en **"Authorize"**.
5. Verás una confirmación de que estás autenticado (icono de candado cerrado).

---

### Paso 5: Realizar peticiones protegidas

Ahora puedes llamar a cualquier endpoint protegido (facturas, productos, empleados, etc.):

1. Busca el endpoint que quieras probar, ej: **`GET /facturas`** (sección _Facturación_).
2. Haz clic en **"Try it out"** → **"Execute"**.
3. El token se incluirá automáticamente en el header `Authorization` de cada petición.

---

### Cerrar sesión / Retirar el token

1. Vuelve a hacer clic en el botón **`Authorize`**.
2. Haz clic en **"Logout"** o simplemente cierra el modal.
3. El token será removido y no se incluirá en las próximas peticiones.

---

### Troubleshooting

| Problema                                    | Solución                                                                                     |
| ------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Token expirado                              | Repite Paso 3 para obtener un nuevo token.                                                   |
| `401 Unauthorized`                          | Verifica que el token sea válido y esté correctamente copiado (incluir `Bearer ` al inicio). |
| `200 OK` pero sin datos                     | Asegúrate de que tu usuario tenga permisos o que existan datos en la BD.                     |
| Swagger no conserva el token entre recargas | Esto es normal; vuelve a autenticarte.                                                       |

---

## Endpoints

### Auth (`/api/v1/auth`)

| Método | Ruta             | Auth | Descripción                                                                            |
| ------ | ---------------- | ---- | -------------------------------------------------------------------------------------- |
| `POST` | `/auth/register` | —    | Crea usuario. Valida username único y contraseña segura (mayús+minús+número ≥8 chars). |
| `POST` | `/auth/login`    | —    | Retorna `{ accessToken, expiresIn, user }`.                                            |
| `GET`  | `/auth/me`       | JWT  | Retorna `{ id, username }` del token.                                                  |

---

### Clientes (`/api/v1/clientes`)

| Método   | Ruta                 | Descripción                                  |
| -------- | -------------------- | -------------------------------------------- |
| `GET`    | `/clientes?search=x` | Lista todos; filtra por nombre o RNC/Cédula. |
| `GET`    | `/clientes/:id`      | Detalle de un cliente.                       |
| `POST`   | `/clientes`          | Crea cliente. Valida unicidad de RNC/Cédula. |
| `PATCH`  | `/clientes/:id`      | Actualiza parcialmente.                      |
| `DELETE` | `/clientes/:id`      | Elimina. Retorna `409` si tiene facturas.    |

---

### Proveedores (`/api/v1/proveedores`)

| Método   | Ruta                    | Descripción                                          |
| -------- | ----------------------- | ---------------------------------------------------- |
| `GET`    | `/proveedores?search=x` | Lista todos; filtra por nombre_empresa o RNC/Cédula. |
| `GET`    | `/proveedores/:id`      | Detalle de un proveedor.                             |
| `POST`   | `/proveedores`          | Crea proveedor. Valida unicidad de RNC/Cédula.       |
| `PATCH`  | `/proveedores/:id`      | Actualiza parcialmente.                              |
| `DELETE` | `/proveedores/:id`      | Elimina (hard delete).                               |

---

### Inventario — Categorías (`/api/v1/categorias`)

| Método   | Ruta              | Descripción                        |
| -------- | ----------------- | ---------------------------------- |
| `GET`    | `/categorias`     | Lista todas, ordenadas por nombre. |
| `GET`    | `/categorias/:id` | Detalle.                           |
| `POST`   | `/categorias`     | Crea. Valida nombre único.         |
| `PATCH`  | `/categorias/:id` | Actualiza nombre.                  |
| `DELETE` | `/categorias/:id` | Elimina. `409` si tiene productos. |

---

### Inventario — Productos (`/api/v1/productos`)

| Método   | Ruta                                | Descripción                                                     |
| -------- | ----------------------------------- | --------------------------------------------------------------- |
| `GET`    | `/productos?search=x&categoriaId=y` | Lista con filtros opcionales.                                   |
| `GET`    | `/productos/bajo-stock`             | Productos donde `stock_actual <= stock_minimo`.                 |
| `GET`    | `/productos/:id`                    | Detalle (incluye `categoriaNombre`).                            |
| `POST`   | `/productos`                        | Crea. Valida nombre único, costo ≤ precio, categoría existente. |
| `PATCH`  | `/productos/:id`                    | Actualiza datos maestros. **No modifica `stockActual`.**        |
| `DELETE` | `/productos/:id`                    | `409` si tiene facturas o movimientos.                          |

---

### Inventario — Movimientos (`/api/v1/inventario`)

| Método | Ruta                                                  | Descripción                                                            |
| ------ | ----------------------------------------------------- | ---------------------------------------------------------------------- |
| `POST` | `/inventario/entrada`                                 | Registra entrada de stock. Atómico: actualiza stock + crea movimiento. |
| `POST` | `/inventario/ajuste`                                  | Fija stock absoluto. Calcula delta y registra `Entrada` o `Salida`.    |
| `GET`  | `/inventario/movimientos?productoId&tipo&desde&hasta` | Lista movimientos con filtros.                                         |
| `GET`  | `/inventario/movimientos/producto/:productoId`        | Historial de un producto.                                              |

> La única forma de modificar `stockActual` es a través de estos endpoints o al crear una factura (`CreateInvoiceUseCase`). Nunca modificar el stock directamente.

---

### Facturación (`/api/v1/facturas`)

| Método | Ruta        | Descripción                                                                                             |
| ------ | ----------- | ------------------------------------------------------------------------------------------------------- |
| `POST` | `/facturas` | Crea factura. Descuenta stock y registra movimientos atomicamente. ITBIS 18% calculado automáticamente. |

**Flujo transaccional** (todo en un único `DataSource.transaction()`):

1. Carga los productos en paralelo.
2. Descuenta stock (`producto.withStockDescontado(n)`).
3. Construye el agregado `Factura` con ITBIS al 18%.
4. Persiste: factura + stocks + movimientos_inventario.

---

### Nómina — Departamentos (`/api/v1/departamentos`)

| Método   | Ruta                 | Descripción                         |
| -------- | -------------------- | ----------------------------------- |
| `GET`    | `/departamentos`     | Lista todos ordenados por nombre.   |
| `GET`    | `/departamentos/:id` | Detalle.                            |
| `POST`   | `/departamentos`     | Crea. Valida nombre único.          |
| `PATCH`  | `/departamentos/:id` | Actualiza nombre.                   |
| `DELETE` | `/departamentos/:id` | `409` si tiene empleados asignados. |

---

### Nómina — Cargos (`/api/v1/cargos`)

| Método   | Ruta          | Descripción                         |
| -------- | ------------- | ----------------------------------- |
| `GET`    | `/cargos`     | Lista todos ordenados por nombre.   |
| `GET`    | `/cargos/:id` | Detalle.                            |
| `POST`   | `/cargos`     | Crea cargo con `salarioBase`.       |
| `PATCH`  | `/cargos/:id` | Actualiza nombre o salarioBase.     |
| `DELETE` | `/cargos/:id` | `409` si tiene empleados asignados. |

---

### Nómina — Conceptos Salariales (`/api/v1/conceptos-salariales`)

| Método   | Ruta                        | Descripción                                          |
| -------- | --------------------------- | ---------------------------------------------------- |
| `GET`    | `/conceptos-salariales`     | Lista todos.                                         |
| `GET`    | `/conceptos-salariales/:id` | Detalle.                                             |
| `POST`   | `/conceptos-salariales`     | Crea con `montoFijo` XOR `porcentaje` (nunca ambos). |
| `PATCH`  | `/conceptos-salariales/:id` | Actualiza.                                           |
| `DELETE` | `/conceptos-salariales/:id` | Hard delete.                                         |

---

### Nómina — Empleados (`/api/v1/empleados`)

| Método   | Ruta                                                  | Descripción                                                          |
| -------- | ----------------------------------------------------- | -------------------------------------------------------------------- |
| `GET`    | `/empleados?search=&departamentoId=&cargoId=&estado=` | Lista con filtros opcionales.                                        |
| `GET`    | `/empleados/:id`                                      | Detalle (incluye `cargoNombre`, `departamentoNombre`).               |
| `POST`   | `/empleados`                                          | Crea. Cédula validada (formato RD), cédula única, salario del cargo. |
| `PATCH`  | `/empleados/:id`                                      | Actualiza datos; si cambia `cargoId`, actualiza `salarioBase`.       |
| `PATCH`  | `/empleados/:id/estado`                               | Activa (`Activo`) o inactiva (`Inactivo`) el empleado.               |
| `DELETE` | `/empleados/:id`                                      | `409` si tiene nóminas; preferir cambio de estado.                   |

---

### Nómina — Procesamiento (`/api/v1/nominas`)

| Método | Ruta                   | Descripción                                                             |
| ------ | ---------------------- | ----------------------------------------------------------------------- |
| `POST` | `/nominas/procesar`    | Procesa nómina quincenal: AFP + SFS + ISR + conceptos extra opcionales. |
| `GET`  | `/nominas`             | Lista nóminas procesadas.                                               |
| `GET`  | `/nominas/:id`         | Detalle de una nómina.                                                  |
| `GET`  | `/nominas/:id/reporte` | Reporte agrupado por empleado con totales de ingresos/deducciones/neto. |

**Cálculos de deducciones legales (Ley 87-01 / DGII):**

| Concepto | Tasa                                                                         |
| -------- | ---------------------------------------------------------------------------- |
| AFP      | 2.87% del salario quincenal                                                  |
| SFS      | 3.04% del salario quincenal                                                  |
| ISR      | Escala anual (≤416,220 → 0%; ≤624,329 → 15%; ≤867,123 → 20%; >867,123 → 25%) |

---

## Utilidades compartidas

| Archivo                                                      | Propósito                                                |
| ------------------------------------------------------------ | -------------------------------------------------------- |
| `src/shared/domain/entity.base.ts`                           | Clase base para entidades de dominio (`id`, `equals()`)  |
| `src/shared/domain/value-objects/money.value-object.ts`      | `Money` inmutable sobre `decimal.js`                     |
| `src/shared/domain/value-objects/rnc-cedula.value-object.ts` | Valida RNC (9 dígitos) y Cédula (11 dígitos) dominicanos |
| `src/shared/infrastructure/database/base.orm-entity.ts`      | ORM base con `createdAt` / `updatedAt`                   |

---

## Path aliases (tsconfig)

| Alias        | Resuelve a      |
| ------------ | --------------- |
| `@shared/*`  | `src/shared/*`  |
| `@modules/*` | `src/modules/*` |

---

## Estructura de directorios

```
src/
├── app.module.ts
├── main.ts
├── database/
│   └── migrations/
├── modules/
│   ├── seguridad/          # Auth (JWT)
│   ├── clientes/
│   ├── proveedores/
│   ├── inventario/         # Categorías, Productos, Movimientos
│   ├── facturacion/
│   └── nomina/             # Departamentos, Cargos, Conceptos, Empleados, Nóminas
└── shared/
    ├── domain/
    │   ├── entity.base.ts
    │   └── value-objects/
    └── infrastructure/
        └── database/
```
