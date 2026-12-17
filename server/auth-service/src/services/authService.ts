import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { IUserRepository } from '../repositories/userRepository.js';
import type { IRefreshTokenRepository } from '../repositories/refreshTokenRepository.js';
import type { UserAttributes, UserRole } from '../models/User.js';
import type { LoginInput, RegisterInput } from '../validators/authValidators.js';
import { AuthenticationError, ConflictError, NotFoundError } from '../utils/errors.js';

export interface PublicUserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  rewardPoints: number;
  createdAt?: Date;
}

export interface AuthTokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export interface AuthResponse {
  user: PublicUserProfile;
  tokens: AuthTokenPair;
}

function toPublicProfile(user: UserAttributes): PublicUserProfile {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    rewardPoints: user.rewardPoints,
    createdAt: user.createdAt,
  };
}

function hashToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}

export class AuthService {
  private readonly userRepo: IUserRepository;
  private readonly refreshTokenRepo: IRefreshTokenRepository;

  constructor(userRepo: IUserRepository, refreshTokenRepo: IRefreshTokenRepository) {
    this.userRepo = userRepo;
    this.refreshTokenRepo = refreshTokenRepo;
  }

  async register(input: RegisterInput): Promise<AuthResponse> {
    const existing = await this.userRepo.findByEmail(input.email);
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const createdUser = await this.userRepo.create({
      email: input.email,
      passwordHash,
      fullName: input.fullName,
      role: 'ATHLETE',
    });

    const tokens = await this.issueTokenPair(createdUser);
    return {
      user: toPublicProfile(createdUser),
      tokens,
    };
  }

  async login(input: LoginInput): Promise<AuthResponse> {
    const user = await this.userRepo.findByEmail(input.email);
    if (!user || !user.isActive) {
      throw new AuthenticationError('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(input.password, user.passwordHash);
    if (!isMatch) {
      throw new AuthenticationError('Invalid email or password');
    }

    const tokens = await this.issueTokenPair(user);
    return {
      user: toPublicProfile(user),
      tokens,
    };
  }

  async refresh(rawRefreshToken: string): Promise<AuthTokenPair> {
    const tokenHash = hashToken(rawRefreshToken);
    const stored = await this.refreshTokenRepo.findByTokenHash(tokenHash);

    if (!stored || stored.revokedAt !== null || stored.expiresAt.getTime() <= Date.now()) {
      throw new AuthenticationError('Refresh token is invalid or expired');
    }

    const user = await this.userRepo.findById(stored.userId);
    if (!user || !user.isActive) {
      throw new AuthenticationError('Account is inactive or unavailable');
    }

    await this.refreshTokenRepo.revokeByTokenHash(tokenHash);
    return this.issueTokenPair(user);
  }

  async logout(rawRefreshToken: string): Promise<void> {
    const tokenHash = hashToken(rawRefreshToken);
    await this.refreshTokenRepo.revokeByTokenHash(tokenHash);
  }

  async getProfile(userId: string): Promise<PublicUserProfile> {
    const user = await this.userRepo.findById(userId);
    if (!user || !user.isActive) {
      throw new NotFoundError('Athlete profile not found');
    }
    return toPublicProfile(user);
  }

  private async issueTokenPair(user: UserAttributes): Promise<AuthTokenPair> {
    const expiresIn = env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'];
    const accessToken = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
      },
      env.JWT_ACCESS_SECRET,
      { expiresIn }
    );

    const rawRefreshToken = randomBytes(48).toString('hex');
    const tokenHash = hashToken(rawRefreshToken);
    const expiresAt = new Date(
      Date.now() + env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000
    );

    await this.refreshTokenRepo.create({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    };
  }
}
