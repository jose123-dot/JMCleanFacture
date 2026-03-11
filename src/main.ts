import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: 'http://localhost:4200',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.setGlobalPrefix('api/v1');

  // ── Swagger ────────────────────────────────────────────────────────────────
  const config = new DocumentBuilder()
    .setTitle('JMCleanFacture API')
    .setDescription(
      'API REST para el sistema de Facturación, Inventario y Nómina (República Dominicana).\n\n' +
      'Todos los endpoints protegidos requieren el header `Authorization: Bearer <token>`.\n' +
      'Obtenga el token en `POST /api/v1/auth/login`.',
    )
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'access-token',
    )
    .addTag('Auth', 'Registro, login y perfil del usuario')
    .addTag('Clientes', 'CRUD de clientes')
    .addTag('Proveedores', 'CRUD de proveedores')
    .addTag('Inventario — Categorías', 'CRUD de categorías de productos')
    .addTag('Inventario — Productos', 'CRUD de productos')
    .addTag('Inventario — Movimientos', 'Movimientos de stock: entradas y ajustes')
    .addTag('Facturación', 'Creación y consulta de facturas')
    .addTag('Nómina — Departamentos', 'CRUD de departamentos')
    .addTag('Nómina — Cargos', 'CRUD de cargos y salarios base')
    .addTag('Nómina — Conceptos Salariales', 'CRUD de conceptos extra (bonos, descuentos)')
    .addTag('Nómina — Empleados', 'CRUD de empleados')
    .addTag('Nómina — Procesamiento', 'Procesamiento y reportes de nómina quincenal')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  // Served at /api (separate from the /api/v1 REST prefix)
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });
  // ──────────────────────────────────────────────────────────────────────────

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Application running on:  http://localhost:${port}/api/v1`);
  console.log(`Swagger UI available at: http://localhost:${port}/api`);
}

bootstrap();
