import { NominaRdDomainService } from './nomina-rd.domain-service';
import { Money } from '@shared/domain/value-objects/money.value-object';

describe('NominaRdDomainService', () => {
  // ── helpers ──────────────────────────────────────────────────────────────────

  const sal = (amount: number) => Money.of(amount);

  const conceptoOf = (conceptoId: number, conceptos: ReturnType<typeof NominaRdDomainService.calcularConceptos>) =>
    conceptos.find((c) => c.conceptoId === conceptoId)!;

  // ── AFP (2.87 %) ──────────────────────────────────────────────────────────────

  describe('AFP deduction', () => {
    it('is 2.87% of the quincenal salary', () => {
      const conceptos = NominaRdDomainService.calcularConceptos(1, sal(20_000));
      const afp = conceptoOf(NominaRdDomainService.CONCEPTO_AFP_ID, conceptos);

      // salario quincenal = 10,000  →  AFP = 10,000 × 2.87% = 287.00
      expect(afp.tipo).toBe('Deduccion');
      expect(afp.montoAplicado.toString()).toBe('287.00');
    });

    it('scales correctly for a higher salary', () => {
      const conceptos = NominaRdDomainService.calcularConceptos(1, sal(40_000));
      const afp = conceptoOf(NominaRdDomainService.CONCEPTO_AFP_ID, conceptos);

      // salario quincenal = 20,000  →  AFP = 20,000 × 2.87% = 574.00
      expect(afp.montoAplicado.toString()).toBe('574.00');
    });
  });

  // ── SFS (3.04 %) ─────────────────────────────────────────────────────────────

  describe('SFS deduction', () => {
    it('is 3.04% of the quincenal salary', () => {
      const conceptos = NominaRdDomainService.calcularConceptos(1, sal(20_000));
      const sfs = conceptoOf(NominaRdDomainService.CONCEPTO_SFS_ID, conceptos);

      // salario quincenal = 10,000  →  SFS = 10,000 × 3.04% = 304.00
      expect(sfs.tipo).toBe('Deduccion');
      expect(sfs.montoAplicado.toString()).toBe('304.00');
    });
  });

  // ── Quincenal salary concept ──────────────────────────────────────────────────

  describe('Salario Quincenal concept', () => {
    it('is half the monthly salary and typed as Ingreso', () => {
      const conceptos = NominaRdDomainService.calcularConceptos(1, sal(30_000));
      const salario = conceptoOf(NominaRdDomainService.CONCEPTO_SALARIO_ID, conceptos);

      expect(salario.tipo).toBe('Ingreso');
      expect(salario.montoAplicado.toString()).toBe('15000.00');
    });
  });

  // ── ISR — Tier 1: annual income ≤ 416,220 → 0 % ───────────────────────────────

  describe('ISR — Tier 1 (annual ≤ 416,220 → 0%)', () => {
    it('is zero when annual salary equals the upper boundary (416,220)', () => {
      // 416,220 / 12 = 34,685 monthly
      const isr = NominaRdDomainService.calcularIsrQuincenal(sal(34_685));
      expect(isr.toString()).toBe('0.00');
    });

    it('is zero for a salary well below the first threshold', () => {
      const isr = NominaRdDomainService.calcularIsrQuincenal(sal(20_000));
      expect(isr.toString()).toBe('0.00');
    });
  });

  // ── ISR — Tier 2: 416,220 < annual ≤ 624,329 → 15 % on excedente ────────────

  describe('ISR — Tier 2 (416,220 < annual ≤ 624,329 → 15%)', () => {
    it('calculates 15% on the amount exceeding 416,220', () => {
      // Monthly 40,000  →  annual 480,000
      // ISR anual = (480,000 - 416,220) × 0.15 = 63,780 × 0.15 = 9,567.00
      // ISR quincenal = 9,567 / 24 = 398.625  →  rounded to 398.63
      const isr = NominaRdDomainService.calcularIsrQuincenal(sal(40_000));
      expect(isr.toString()).toBe('398.63');
    });
  });

  // ── ISR — Tier 3: 624,329 < annual ≤ 867,123 → 31,216 + 20 % on excedente ──

  describe('ISR — Tier 3 (624,329 < annual ≤ 867,123 → 31,216 + 20%)', () => {
    it('adds 31,216 + 20% on amount exceeding 624,329', () => {
      // Monthly 60,000  →  annual 720,000
      // ISR anual = 31,216 + (720,000 - 624,329) × 0.20
      //           = 31,216 + 95,671 × 0.20
      //           = 31,216 + 19,134.20 = 50,350.20
      // ISR quincenal = 50,350.20 / 24 = 2,097.925  →  rounded to 2,097.93
      const isr = NominaRdDomainService.calcularIsrQuincenal(sal(60_000));
      expect(isr.toString()).toBe('2097.93');
    });
  });

  // ── ISR — Tier 4: annual > 867,123 → 79,776 + 25 % on excedente ─────────────

  describe('ISR — Tier 4 (annual > 867,123 → 79,776 + 25%)', () => {
    it('adds 79,776 + 25% on amount exceeding 867,123', () => {
      // Monthly 80,000  →  annual 960,000
      // ISR anual = 79,776 + (960,000 - 867,123) × 0.25
      //           = 79,776 + 92,877 × 0.25
      //           = 79,776 + 23,219.25 = 102,995.25
      // ISR quincenal = 102,995.25 / 24 = 4,291.46875  →  rounded to 4,291.47
      const isr = NominaRdDomainService.calcularIsrQuincenal(sal(80_000));
      expect(isr.toString()).toBe('4291.47');
    });
  });

  // ── ISR quincenal division ────────────────────────────────────────────────────

  describe('ISR quincenal division', () => {
    it('divides the annual ISR by 24 quincenas', () => {
      // Monthly 40,000  →  annual 480,000
      // Annual ISR = 9,567.00  →  9,567 / 24 = 398.625 → 398.63
      const isr = NominaRdDomainService.calcularIsrQuincenal(sal(40_000));
      const isrAnual = 9_567;
      const expectedPerQuincena = isrAnual / 24; // 398.625
      // Verify it's approximately isrAnual / 24 (within 1 cent)
      expect(Math.abs(isr.toNumber() - expectedPerQuincena)).toBeLessThan(0.01);
    });
  });

  // ── calcularConceptos integration ─────────────────────────────────────────────

  describe('calcularConceptos — full output', () => {
    it('returns exactly 4 concepts for any employee', () => {
      const conceptos = NominaRdDomainService.calcularConceptos(42, sal(25_000));
      expect(conceptos).toHaveLength(4);
    });

    it('tags the employee id on every concept', () => {
      const conceptos = NominaRdDomainService.calcularConceptos(99, sal(25_000));
      expect(conceptos.every((c) => c.empleadoId === 99)).toBe(true);
    });

    it('has exactly one Ingreso and three Deducciones', () => {
      const conceptos = NominaRdDomainService.calcularConceptos(1, sal(25_000));
      const ingresos = conceptos.filter((c) => c.tipo === 'Ingreso');
      const deducciones = conceptos.filter((c) => c.tipo === 'Deduccion');
      expect(ingresos).toHaveLength(1);
      expect(deducciones).toHaveLength(3);
    });
  });
});
