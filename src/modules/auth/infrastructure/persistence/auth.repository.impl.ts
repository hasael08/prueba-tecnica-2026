import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import { IAuthRepository } from '../../domain/repositories/auth.repository.interface';
import { UserEntity } from './entities/user.entity';
import { TokenBlacklistEntity } from './entities/token-blacklist.entity';

/**
 * Infrastructure adapter implementing IAuthRepository with TypeORM.
 */
@Injectable()
export class AuthRepositoryImpl implements IAuthRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    @InjectRepository(TokenBlacklistEntity)
    private readonly tokenBlacklistRepo: Repository<TokenBlacklistEntity>,
  ) {}

  async findByUsername(username: string): Promise<UserEntity | null> {
    return this.userRepo.findOne({ where: { username } });
  }

  async findById(id: number): Promise<UserEntity | null> {
    return this.userRepo.findOne({ where: { id } });
  }

  async createUser(
    username: string,
    hashedPassword: string,
  ): Promise<UserEntity> {
    const user = this.userRepo.create({
      username,
      password: hashedPassword,
    });
    return this.userRepo.save(user);
  }

  async usernameExists(username: string): Promise<boolean> {
    const count = await this.userRepo.count({ where: { username } });
    return count > 0;
  }

  async blacklistToken(
    token: string,
    userId: number,
    expiresAt: Date,
  ): Promise<void> {
    const entry = this.tokenBlacklistRepo.create({
      token,
      userId,
      expiresAt,
    });
    await this.tokenBlacklistRepo.save(entry);
  }

  async isTokenBlacklisted(token: string): Promise<boolean> {
    const count = await this.tokenBlacklistRepo.count({ where: { token } });
    return count > 0;
  }

  async cleanExpiredTokens(): Promise<void> {
    await this.tokenBlacklistRepo.delete({
      expiresAt: LessThan(new Date()),
    });
  }
}
