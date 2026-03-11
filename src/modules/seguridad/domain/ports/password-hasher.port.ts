/**
 * Port that isolates the password-hashing algorithm from the domain.
 * The concrete implementation (bcryptjs) lives in infrastructure.
 */
export interface IPasswordHasher {
  hash(plainPassword: string): Promise<string>;
  compare(plainPassword: string, hash: string): Promise<boolean>;
}

export const PASSWORD_HASHER = Symbol('IPasswordHasher');
