import { UserEntity } from '../../infrastructure/persistence/entities/user.entity';

/**
 * Port (domain interface) for authentication repository.
 * Defines the contract that any persistence adapter must fulfill.
 */
export interface IAuthRepository {
  /** Find user by username */
  findByUsername(username: string): Promise<UserEntity | null>;

  /** Find user by ID */
  findById(id: number): Promise<UserEntity | null>;

  /** Create a new user */
  createUser(username: string, hashedPassword: string): Promise<UserEntity>;

  /** Check if username already exists */
  usernameExists(username: string): Promise<boolean>;

  /** Add a token to the blacklist */
  blacklistToken(token: string, userId: number, expiresAt: Date): Promise<void>;

  /** Check if a token is blacklisted */
  isTokenBlacklisted(token: string): Promise<boolean>;

  /** Clean up expired blacklisted tokens */
  cleanExpiredTokens(): Promise<void>;
}
