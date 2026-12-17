import {
  RefreshToken,
  type RefreshTokenAttributes,
  type RefreshTokenCreationAttributes,
} from '../models/RefreshToken.js';

export interface IRefreshTokenRepository {
  create(data: RefreshTokenCreationAttributes): Promise<RefreshTokenAttributes>;
  findByTokenHash(tokenHash: string): Promise<RefreshTokenAttributes | null>;
  revokeByTokenHash(tokenHash: string): Promise<void>;
  revokeAllForUser(userId: string): Promise<void>;
}

export class SequelizeRefreshTokenRepository implements IRefreshTokenRepository {
  async create(data: RefreshTokenCreationAttributes): Promise<RefreshTokenAttributes> {
    const created = await RefreshToken.create(data);
    return created.get({ plain: true });
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshTokenAttributes | null> {
    const record = await RefreshToken.findOne({ where: { tokenHash } });
    return record ? record.get({ plain: true }) : null;
  }

  async revokeByTokenHash(tokenHash: string): Promise<void> {
    await RefreshToken.update(
      { revokedAt: new Date() },
      { where: { tokenHash, revokedAt: null } }
    );
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await RefreshToken.update(
      { revokedAt: new Date() },
      { where: { userId, revokedAt: null } }
    );
  }
}
