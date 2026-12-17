import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_ACCESS_SECRET = 'test-access-secret-minimum-32-characters-long';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-minimum-32-characters-long';

import { AuthService } from '../src/services/authService.js';
import type { IUserRepository } from '../src/repositories/userRepository.js';
import type { IRefreshTokenRepository } from '../src/repositories/refreshTokenRepository.js';
import type { UserAttributes, UserCreationAttributes } from '../src/models/User.js';
import type {
  RefreshTokenAttributes,
  RefreshTokenCreationAttributes,
} from '../src/models/RefreshToken.js';
import { AuthenticationError, ConflictError } from '../src/utils/errors.js';

class InMemoryUserRepo implements IUserRepository {
  private users: UserAttributes[] = [];

  async findByEmail(email: string): Promise<UserAttributes | null> {
    return this.users.find((u) => u.email === email.toLowerCase()) ?? null;
  }

  async findById(id: string): Promise<UserAttributes | null> {
    return this.users.find((u) => u.id === id) ?? null;
  }

  async create(data: UserCreationAttributes): Promise<UserAttributes> {
    const user: UserAttributes = {
      id: `user-${this.users.length + 1}`,
      email: data.email.toLowerCase(),
      passwordHash: data.passwordHash,
      fullName: data.fullName,
      role: data.role ?? 'ATHLETE',
      rewardPoints: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.push(user);
    return user;
  }
}

class InMemoryRefreshTokenRepo implements IRefreshTokenRepository {
  private tokens: RefreshTokenAttributes[] = [];

  async create(data: RefreshTokenCreationAttributes): Promise<RefreshTokenAttributes> {
    const token: RefreshTokenAttributes = {
      id: `rt-${this.tokens.length + 1}`,
      userId: data.userId,
      tokenHash: data.tokenHash,
      expiresAt: data.expiresAt,
      revokedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.tokens.push(token);
    return token;
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshTokenAttributes | null> {
    return this.tokens.find((t) => t.tokenHash === tokenHash) ?? null;
  }

  async revokeByTokenHash(tokenHash: string): Promise<void> {
    const found = this.tokens.find((t) => t.tokenHash === tokenHash && t.revokedAt === null);
    if (found) {
      found.revokedAt = new Date();
    }
  }

  async revokeAllForUser(userId: string): Promise<void> {
    for (const token of this.tokens) {
      if (token.userId === userId && token.revokedAt === null) {
        token.revokedAt = new Date();
      }
    }
  }
}

describe('AuthService', () => {
  it('registers a new athlete and issues JWT + refresh token', async () => {
    const service = new AuthService(new InMemoryUserRepo(), new InMemoryRefreshTokenRepo());
    const result = await service.register({
      email: 'athlete@kineticlab.io',
      password: 'StrongPassword123',
      fullName: 'Alex Mercer',
    });

    assert.equal(result.user.email, 'athlete@kineticlab.io');
    assert.equal(result.user.role, 'ATHLETE');
    assert.ok(result.tokens.accessToken.length > 20);
    assert.ok(result.tokens.refreshToken.length > 20);
  });

  it('throws ConflictError on duplicate email registration', async () => {
    const service = new AuthService(new InMemoryUserRepo(), new InMemoryRefreshTokenRepo());
    await service.register({
      email: 'dup@kineticlab.io',
      password: 'StrongPassword123',
      fullName: 'Alex Mercer',
    });

    await assert.rejects(
      () =>
        service.register({
          email: 'dup@kineticlab.io',
          password: 'StrongPassword123',
          fullName: 'Alex Mercer',
        }),
      ConflictError
    );
  });

  it('rejects invalid login password with AuthenticationError', async () => {
    const service = new AuthService(new InMemoryUserRepo(), new InMemoryRefreshTokenRepo());
    await service.register({
      email: 'login@kineticlab.io',
      password: 'StrongPassword123',
      fullName: 'Alex Mercer',
    });

    await assert.rejects(
      () =>
        service.login({
          email: 'login@kineticlab.io',
          password: 'WrongPassword999',
        }),
      AuthenticationError
    );
  });

  it('rotates refresh token and invalidates the old token', async () => {
    const service = new AuthService(new InMemoryUserRepo(), new InMemoryRefreshTokenRepo());
    const reg = await service.register({
      email: 'rotate@kineticlab.io',
      password: 'StrongPassword123',
      fullName: 'Alex Mercer',
    });

    const rotated = await service.refresh(reg.tokens.refreshToken);
    assert.notEqual(rotated.refreshToken, reg.tokens.refreshToken);

    await assert.rejects(
      () => service.refresh(reg.tokens.refreshToken),
      AuthenticationError
    );
  });
});
