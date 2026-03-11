import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { SeguridadModule } from '@modules/seguridad/seguridad.module';
import { InventarioModule } from '@modules/inventario/inventario.module';
import { FacturacionModule } from '@modules/facturacion/facturacion.module';
import { NominaModule } from '@modules/nomina/nomina.module';
import { ClientesModule } from '@modules/clientes/clientes.module';
import { ProveedoresModule } from '@modules/proveedores/proveedores.module';
import { AuditoriaModule } from '@modules/auditoria/auditoria.module';
import { CajaModule } from '@modules/caja/caja.module';
import { ReportesModule } from '@modules/reportes/reportes.module';
import { AuditInterceptor } from '@modules/auditoria/infrastructure/interceptors/audit.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 3306),
        username: config.get('DB_USER', 'root'),
        password: config.get('DB_PASSWORD', ''),
        database: config.get('DB_NAME', 'jm_facture'),
        autoLoadEntities: true,
        synchronize: config.get('NODE_ENV') !== 'production', // Disable in prod; use migrations
        logging: config.get('NODE_ENV') === 'development',
      }),
    }),
    SeguridadModule,
    InventarioModule,
    FacturacionModule,
    NominaModule,
    ClientesModule,
    ProveedoresModule,
    AuditoriaModule,
    CajaModule,
    ReportesModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
  ],
})
export class AppModule {}
