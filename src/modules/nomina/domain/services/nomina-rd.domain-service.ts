import { Money } from '@shared/domain/value-objects/money.value-object';
import { NominaDetalle } from '../entities/nomina-detalle.entity';

/**
 * Deducciones de nómina según la legislación de República Dominicana.
 * Fuente: Ley 87-01 (Seguridad Social) y Código Tributario RD (ISR).
 * IMPORTANTE: Verifica las escalas anuales vigentes con la DGII antes de producción.
 */
export class NominaRdDomainService {
  // Porcentajes del empleado
  private static readonly AFP_PCT = 2.87; // Administradora de Fondos de Pensiones
  private static readonly SFS_PCT = 3.04; // Seguro Familiar de Salud

  // Conceptos virtuales (IDs reservados en DB para deducciones de ley)
  static readonly CONCEPTO_AFP_ID = 1;
  static readonly CONCEPTO_SFS_ID = 2;
  static readonly CONCEPTO_ISR_ID = 3;
  static readonly CONCEPTO_SALARIO_ID = 4;

  /**
   * Calcula todos los conceptos (ingresos + deducciones) para un empleado quincenal.
   * Recibe el salario mensual y devuelve los detalles ya calculados a la quincena.
   */
  static calcularConceptos(
    empleadoId: number,
    salarioMensual: Money,
  ): Omit<NominaDetalle, 'id' | 'nominaId'>[] {
    const salarioQuincenal = salarioMensual.multiply(0.5);
    const afp = salarioQuincenal.percentage(this.AFP_PCT);
    const sfs = salarioQuincenal.percentage(this.SFS_PCT);
    const isr = this.calcularIsrQuincenal(salarioMensual);

    return [
      {
        empleadoId,
        conceptoId: this.CONCEPTO_SALARIO_ID,
        nombreConcepto: 'Salario Quincenal',
        tipo: 'Ingreso',
        montoAplicado: salarioQuincenal,
      },
      {
        empleadoId,
        conceptoId: this.CONCEPTO_AFP_ID,
        nombreConcepto: `AFP (${this.AFP_PCT}%)`,
        tipo: 'Deduccion',
        montoAplicado: afp,
      },
      {
        empleadoId,
        conceptoId: this.CONCEPTO_SFS_ID,
        nombreConcepto: `SFS (${this.SFS_PCT}%)`,
        tipo: 'Deduccion',
        montoAplicado: sfs,
      },
      {
        empleadoId,
        conceptoId: this.CONCEPTO_ISR_ID,
        nombreConcepto: 'ISR Retenido',
        tipo: 'Deduccion',
        montoAplicado: isr,
      },
    ];
  }

  /**
   * Calcula el ISR quincenal según las escalas anuales de la DGII (RD).
   *
   * Escala anual vigente (verificar con DGII para el año fiscal activo):
   *  - Hasta RD$416,220.00      → 0%
   *  - RD$416,220.01 – 624,329  → 15% sobre el excedente
   *  - RD$624,329.01 – 867,123  → RD$31,216 + 20% sobre el excedente
   *  - Más de RD$867,123        → RD$79,776 + 25% sobre el excedente
   */
  static calcularIsrQuincenal(salarioMensual: Money): Money {
    const salarioAnual = salarioMensual.multiply(12);
    const isrAnual = this.isrAnual(salarioAnual.toNumber());
    // Divide entre 24 quincenas
    return Money.of(isrAnual).multiply(1 / 24);
  }

  private static isrAnual(salarioAnual: number): number {
    if (salarioAnual <= 416_220) return 0;
    if (salarioAnual <= 624_329) return (salarioAnual - 416_220) * 0.15;
    if (salarioAnual <= 867_123) return 31_216 + (salarioAnual - 624_329) * 0.2;
    return 79_776 + (salarioAnual - 867_123) * 0.25;
  }
}
