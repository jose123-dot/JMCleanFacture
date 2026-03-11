import { EntityBase } from '@shared/domain/entity.base';

export type AccionHttp = 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface AuditLogProps {
  id: number;
  usuarioId: number | null;
  accion: AccionHttp;
  modulo: string;
  endpoint: string;
  payload: string | null;
  statusCode: number;
  fecha: Date;
}

export class AuditLog extends EntityBase {
  readonly usuarioId: number | null;
  readonly accion: AccionHttp;
  readonly modulo: string;
  readonly endpoint: string;
  readonly payload: string | null;
  readonly statusCode: number;
  readonly fecha: Date;

  private constructor(props: AuditLogProps) {
    super(props.id);
    this.usuarioId = props.usuarioId;
    this.accion = props.accion;
    this.modulo = props.modulo;
    this.endpoint = props.endpoint;
    this.payload = props.payload;
    this.statusCode = props.statusCode;
    this.fecha = props.fecha;
  }

  static create(props: AuditLogProps): AuditLog {
    return new AuditLog(props);
  }
}
