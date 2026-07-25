import { prisma } from "@/lib/db/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { UpdateProfileInput, ChangePasswordInput } from "@/validators/user.schema";
import { NotFoundError, UnauthorizedError, ConflictError } from "@/lib/api/errors";

export class UserService {
  static async updateProfile(userId: string, input: UpdateProfileInput) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError("User not found");

    if (input.email !== user.email) {
      const existing = await prisma.user.findUnique({
        where: { email: input.email.toLowerCase() },
      });
      if (existing) {
        throw new ConflictError("Email address is already in use");
      }
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        name: input.name,
        email: input.email.toLowerCase(),
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return updated;
  }

  static async changePassword(userId: string, input: ChangePasswordInput) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError("User not found");

    const isValidCurrent = await verifyPassword(input.currentPassword, user.passwordHash);
    if (!isValidCurrent) {
      throw new UnauthorizedError("Current password is incorrect");
    }

    const newHash = await hashPassword(input.newPassword);

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newHash },
    });

    // Invalidate all refresh tokens to force re-login on other devices
    await prisma.refreshToken.deleteMany({
      where: { userId },
    });
  }

  static async deleteAccount(userId: string, password: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError("User not found");

    const isValidPassword = await verifyPassword(password, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedError("Incorrect password. Account deletion aborted.");
    }

    // Cascade delete deletes all links, clicks, refresh tokens
    await prisma.user.delete({
      where: { id: userId },
    });
  }

  static async logoutAllSessions(userId: string) {
    await prisma.refreshToken.deleteMany({
      where: { userId },
    });
  }
}
