import {
  CallHandler,
  ExecutionContext,
  Inject,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { AuditLog, AccionHttp } from '../../domain/entities/audit-log.entity';
import {
  IAuditLogRepository,
  AUDIT_LOG_REPOSITORY,
} from '../../domain/ports/audit-log.repository.port';

const AUDITED_METHODS = new Set<string>(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Global interceptor that registers every mutating HTTP request in audit_logs.
 * Saves: usuario_id, acción, módulo, endpoint, payload, status_code, fecha.
 * Logs are persisted fire-and-forget to avoid slowing down the response.
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    @Inject(AUDIT_LOG_REPOSITORY)
    private readonly auditLogRepo: IAuditLogRepository,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<{
      method: string;
      url: string;
      body: unknown;
      user?: { id: number };
    }>();

    const { method, url } = request;

    if (!AUDITED_METHODS.has(method)) return next.handle();

    const usuarioId = request.user?.id ?? null;
    const modulo = this.extractModulo(url);
    const payload = this.safeStringify(request.body);

    const persist = (statusCode: number) => {
      const log = AuditLog.create({
        id: 0,
        usuarioId,
        accion: method as AccionHttp,
        modulo,
        endpoint: url,
        payload,
        statusCode,
        fecha: new Date(),
      });
      this.auditLogRepo.save(log).catch(() => {
        // Intentionally swallowed — audit failures must not break the request
      });
    };

    return next.handle().pipe(
      tap({
        next: () => {
          const response = context.switchToHttp().getResponse<{ statusCode: number }>();
          persist(response.statusCode ?? 200);
        },
        error: (err: { status?: number }) => {
          persist(err?.status ?? 500);
        },
      }),
    );
  }

  private extractModulo(url: string): string {
    // "/api/v1/facturas/123" → "facturas"
    const segments = url.split('?')[0].split('/').filter(Boolean);
    const versionIdx = segments.findIndex((s) => /^v\d+$/.test(s));
    return versionIdx >= 0
      ? (segments[versionIdx + 1] ?? segments[0] ?? 'unknown')
      : (segments[1] ?? segments[0] ?? 'unknown');
  }

  private safeStringify(body: unknown): string | null {
    if (body === null || body === undefined || Object.keys(body as object).length === 0)
      return null;
    try {
      return JSON.stringify(body);
    } catch {
      return null;
    }
  }
}
