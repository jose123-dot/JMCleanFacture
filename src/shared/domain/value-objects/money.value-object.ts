import Decimal from 'decimal.js';

/**
 * Immutable Money value object.
 * All monetary calculations use decimal.js to avoid floating-point errors.
 */
export class Money {
  private readonly _value: Decimal;

  private constructor(value: Decimal) {
    if (value.isNaN() || !value.isFinite()) {
      throw new Error('Money value must be a finite number');
    }
    this._value = value.toDecimalPlaces(2);
  }

  static of(value: number | string | Decimal): Money {
    return new Money(new Decimal(value));
  }

  static zero(): Money {
    return new Money(new Decimal(0));
  }

  add(other: Money): Money {
    return new Money(this._value.plus(other._value));
  }

  subtract(other: Money): Money {
    return new Money(this._value.minus(other._value));
  }

  multiply(factor: number | string | Decimal): Money {
    return new Money(this._value.times(factor));
  }

  percentage(pct: number): Money {
    return new Money(this._value.times(pct).dividedBy(100));
  }

  greaterThan(other: Money): boolean {
    return this._value.greaterThan(other._value);
  }

  lessThan(other: Money): boolean {
    return this._value.lessThan(other._value);
  }

  equals(other: Money): boolean {
    return this._value.equals(other._value);
  }

  toNumber(): number {
    return this._value.toNumber();
  }

  toString(): string {
    return this._value.toFixed(2);
  }

  /** Called by JSON.stringify — ensures Money serializes as a plain numeric string. */
  toJSON(): string {
    return this._value.toFixed(2);
  }
}
