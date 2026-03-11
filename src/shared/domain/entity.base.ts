/**
 * Base class for all pure domain entities.
 * No ORM decorators — kept clean by design.
 */
export abstract class EntityBase {
  readonly id: number;

  protected constructor(id: number) {
    this.id = id;
  }

  equals(other: EntityBase): boolean {
    if (!(other instanceof EntityBase)) return false;
    return this.id === other.id;
  }
}
