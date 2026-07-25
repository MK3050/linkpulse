import { prisma } from "@/lib/db/prisma";
import { hashPassword, verifyPassword, hashToken, verifyTokenHash } from "@/lib/auth/password";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "@/lib/auth/jwt";
import { SignupInput, LoginInput } from "@/validators/auth.schema";
import { ConflictError, UnauthorizedError, NotFoundError } from "@/lib/api/errors";

export class AuthService {
  static async signup(input: SignupInput) {
    const existingUser = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictError("User with this email already exists");
    }

    const passwordHash = await hashPassword(input.password);

    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email.toLowerCase(),
        passwordHash,
      },
    });

    const accessToken = await signAccessToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    const refreshToken = await signRefreshToken({ userId: user.id });
    const tokenHash = await hashToken(refreshToken);

    // Save refresh token hash in DB (rotation requirement)
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
      accessToken,
      refreshToken,
    };
  }

  static async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });

    if (!user) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const isValidPassword = await verifyPassword(input.password, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const accessToken = await signAccessToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    const refreshToken = await signRefreshToken({ userId: user.id });
    const tokenHash = await hashToken(refreshToken);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
      accessToken,
      refreshToken,
    };
  }

  static async refreshTokens(rawRefreshToken: string) {
    const payload = await verifyRefreshToken(rawRefreshToken);
    if (!payload) {
      throw new UnauthorizedError("Invalid or expired refresh token");
    }

    const storedTokens = await prisma.refreshToken.findMany({
      where: { userId: payload.userId, expiresAt: { gt: new Date() } },
    });

    let matchedTokenRecord = null;
    for (const tokenRecord of storedTokens) {
      const isMatch = await verifyTokenHash(rawRefreshToken, tokenRecord.tokenHash);
      if (isMatch) {
        matchedTokenRecord = tokenRecord;
        break;
      }
    }

    if (!matchedTokenRecord) {
      throw new UnauthorizedError("Refresh token has been revoked or expired");
    }

    // Delete old refresh token (Token rotation enforcement)
    await prisma.refreshToken.delete({
      where: { id: matchedTokenRecord.id },
    });

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    const newAccessToken = await signAccessToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    const newRefreshToken = await signRefreshToken({ userId: user.id });
    const newTokenHash = await hashToken(newRefreshToken);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: newTokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  static async logout(rawRefreshToken?: string) {
    if (rawRefreshToken) {
      const payload = await verifyRefreshToken(rawRefreshToken);
      if (payload) {
        const storedTokens = await prisma.refreshToken.findMany({
          where: { userId: payload.userId },
        });

        for (const tokenRecord of storedTokens) {
          const isMatch = await verifyTokenHash(rawRefreshToken, tokenRecord.tokenHash);
          if (isMatch) {
            await prisma.refreshToken.delete({ where: { id: tokenRecord.id } });
            break;
          }
        }
      }
    }
  }

  static async getCurrentUser(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  }
}
