/**
 * RncCedula — Value object for Dominican Republic tax identifiers.
 *
 * - RNC  (Registro Nacional del Contribuyente): 9 digits → Persona Jurídica
 * - Cédula de Identidad y Electoral:           11 digits → Persona Física
 *
 * The value is stored normalized (digits only, no hyphens or spaces).
 */
export type TipoContribuyente = 'PersonaFisica' | 'PersonaJuridica';

export class RncCedula {
  private readonly _digits: string;
  readonly tipo: TipoContribuyente;

  private constructor(digits: string, tipo: TipoContribuyente) {
    this._digits = digits;
    this.tipo = tipo;
  }

  static of(raw: string): RncCedula {
    const digits = raw.replace(/[\s-]/g, '');

    if (!/^\d+$/.test(digits)) {
      throw new Error(`RNC/Cédula inválido: "${raw}" contiene caracteres no numéricos`);
    }

    if (digits.length === 11) {
      return new RncCedula(digits, 'PersonaFisica');
    }

    if (digits.length === 9) {
      return new RncCedula(digits, 'PersonaJuridica');
    }

    throw new Error(
      `RNC/Cédula inválido: se esperan 9 dígitos (RNC) o 11 dígitos (Cédula), se recibieron ${digits.length}`,
    );
  }

  /** Returns null without throwing — useful for optional fields */
  static tryOf(raw: string | null | undefined): RncCedula | null {
    if (!raw || raw.trim() === '') return null;
    try {
      return RncCedula.of(raw);
    } catch {
      return null;
    }
  }

  isPersonaFisica(): boolean {
    return this.tipo === 'PersonaFisica';
  }

  isPersonaJuridica(): boolean {
    return this.tipo === 'PersonaJuridica';
  }

  /** Normalized: digits only */
  toString(): string {
    return this._digits;
  }

  /** Formatted: XXX-XXXXXXX-X for cédula, X-XX-XXXXX-X for RNC */
  toFormatted(): string {
    if (this.tipo === 'PersonaFisica') {
      // 001-0000000-1
      return `${this._digits.slice(0, 3)}-${this._digits.slice(3, 10)}-${this._digits.slice(10)}`;
    }
    // 1-01-00001-1
    return `${this._digits.slice(0, 1)}-${this._digits.slice(1, 3)}-${this._digits.slice(3, 8)}-${this._digits.slice(8)}`;
  }

  equals(other: RncCedula): boolean {
    return this._digits === other._digits;
  }
}
