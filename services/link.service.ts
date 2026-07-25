import { prisma } from "@/lib/db/prisma";
import { redis } from "@/lib/redis/client";
import { generateShortCode, isReservedCode, isValidCustomAlias } from "@/lib/utils/shortcode";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { CreateLinkInput, UpdateLinkInput } from "@/validators/link.schema";
import { ConflictError, NotFoundError, ForbiddenError, ValidationError } from "@/lib/api/errors";
import { ClickMetaData } from "@/lib/analytics/parser";

const CACHE_TTL_SECONDS = 3600; // 1 hour Redis cache

export interface GetLinksQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: "all" | "active" | "expired" | "disabled";
  sortBy?: "createdAt" | "clicks" | "title";
  sortOrder?: "asc" | "desc";
}

export class LinkService {
  static async createLink(userId: string, input: CreateLinkInput) {
    let shortCode = input.customAlias?.trim();

    if (shortCode) {
      if (!isValidCustomAlias(shortCode)) {
        throw new ValidationError("Custom alias is invalid or uses a reserved keyword");
      }

      const existingAlias = await prisma.link.findFirst({
        where: {
          OR: [{ shortCode: shortCode }, { customAlias: shortCode }],
        },
      });

      if (existingAlias) {
        throw new ConflictError("Custom alias is already taken");
      }
    } else {
      // Auto-generate short code with collision check loop
      let attempts = 0;
      do {
        shortCode = generateShortCode(7);
        const existing = await prisma.link.findUnique({
          where: { shortCode },
        });
        if (!existing && !isReservedCode(shortCode)) {
          break;
        }
        attempts++;
      } while (attempts < 10);
    }

    const passwordHash = input.password ? await hashPassword(input.password) : null;
    const expiresAt = input.expiresAt ? new Date(input.expiresAt) : null;

    const link = await prisma.link.create({
      data: {
        originalUrl: input.originalUrl,
        shortCode,
        customAlias: input.customAlias || null,
        title: input.title || null,
        description: input.description || null,
        expiresAt,
        passwordHash,
        userId,
      },
    });

    // Populate Redis cache
    await redis.set(`link:${shortCode}`, JSON.stringify(link), { ex: CACHE_TTL_SECONDS });

    return link;
  }

  static async resolveLink(identifier: string) {
    // Step 1: Check Redis Cache
    const cachedLinkJson = await redis.get<string>(`link:${identifier}`);
    if (cachedLinkJson) {
      const cachedLink = typeof cachedLinkJson === "string" ? JSON.parse(cachedLinkJson) : cachedLinkJson;
      return cachedLink;
    }

    // Step 2: Query Database
    const link = await prisma.link.findFirst({
      where: {
        OR: [{ shortCode: identifier }, { customAlias: identifier }],
      },
    });

    if (!link) {
      throw new NotFoundError("Short link not found");
    }

    // Cache the result
    await redis.set(`link:${identifier}`, JSON.stringify(link), { ex: CACHE_TTL_SECONDS });

    return link;
  }

  static async recordClick(linkId: string, meta: ClickMetaData) {
    try {
      // Async database write for click analytics
      await prisma.$transaction([
        prisma.click.create({
          data: {
            linkId,
            ip: meta.ip,
            country: meta.country,
            city: meta.city,
            device: meta.device,
            browser: meta.browser,
            os: meta.os,
            referrer: meta.referrer,
            userAgent: meta.userAgent,
          },
        }),
        prisma.link.update({
          where: { id: linkId },
          data: { clicks: { increment: 1 } },
        }),
      ]);

      // Invalidate Redis link cache so click counter updates
      const link = await prisma.link.findUnique({ where: { id: linkId } });
      if (link) {
        await redis.del(`link:${link.shortCode}`);
        if (link.customAlias) await redis.del(`link:${link.customAlias}`);
      }
    } catch (error) {
      console.error("Failed to record async click analytics:", error);
    }
  }

  static async verifyLinkPassword(linkId: string, password: string): Promise<boolean> {
    const link = await prisma.link.findUnique({ where: { id: linkId } });
    if (!link || !link.passwordHash) return true;
    return verifyPassword(password, link.passwordHash);
  }

  static async getUserLinks(userId: string, query: GetLinksQuery) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const whereClause: any = { userId };

    if (query.search) {
      whereClause.OR = [
        { title: { contains: query.search, mode: "insensitive" } },
        { originalUrl: { contains: query.search, mode: "insensitive" } },
        { shortCode: { contains: query.search, mode: "insensitive" } },
        { customAlias: { contains: query.search, mode: "insensitive" } },
      ];
    }

    if (query.status === "active") {
      whereClause.isActive = true;
      whereClause.OR = [
        { expiresAt: null },
        { expiresAt: { gt: new Date() } },
      ];
    } else if (query.status === "expired") {
      whereClause.expiresAt = { lte: new Date() };
    } else if (query.status === "disabled") {
      whereClause.isActive = false;
    }

    const sortBy = query.sortBy || "createdAt";
    const sortOrder = query.sortOrder || "desc";

    const [links, total] = await Promise.all([
      prisma.link.findMany({
        where: whereClause,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      prisma.link.count({ where: whereClause }),
    ]);

    return {
      links,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getLinkById(userId: string, linkId: string) {
    const link = await prisma.link.findUnique({
      where: { id: linkId },
    });

    if (!link) {
      throw new NotFoundError("Link not found");
    }

    if (link.userId !== userId) {
      throw new ForbiddenError("You do not have permission to view this link");
    }

    return link;
  }

  static async updateLink(userId: string, linkId: string, input: UpdateLinkInput) {
    const existing = await LinkService.getLinkById(userId, linkId);

    const updateData: any = {};

    if (input.originalUrl !== undefined) updateData.originalUrl = input.originalUrl;
    if (input.title !== undefined) updateData.title = input.title;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.isActive !== undefined) updateData.isActive = input.isActive;
    if (input.expiresAt !== undefined) {
      updateData.expiresAt = input.expiresAt ? new Date(input.expiresAt) : null;
    }
    if (input.password !== undefined) {
      updateData.passwordHash = input.password ? await hashPassword(input.password) : null;
    }

    if (input.customAlias !== undefined && input.customAlias !== existing.customAlias) {
      const newAlias = input.customAlias?.trim();
      if (newAlias) {
        if (!isValidCustomAlias(newAlias)) {
          throw new ValidationError("Invalid custom alias or reserved keyword");
        }
        const taken = await prisma.link.findFirst({
          where: {
            OR: [{ shortCode: newAlias }, { customAlias: newAlias }],
            NOT: { id: linkId },
          },
        });
        if (taken) {
          throw new ConflictError("Custom alias is already taken");
        }
      }
      updateData.customAlias = newAlias || null;
    }

    const updated = await prisma.link.update({
      where: { id: linkId },
      data: updateData,
    });

    // Clear Redis Cache
    await redis.del(`link:${existing.shortCode}`);
    if (existing.customAlias) await redis.del(`link:${existing.customAlias}`);
    await redis.set(`link:${updated.shortCode}`, JSON.stringify(updated), { ex: CACHE_TTL_SECONDS });

    return updated;
  }

  static async deleteLink(userId: string, linkId: string) {
    const link = await LinkService.getLinkById(userId, linkId);

    await prisma.link.delete({
      where: { id: linkId },
    });

    await redis.del(`link:${link.shortCode}`);
    if (link.customAlias) await redis.del(`link:${link.customAlias}`);
  }

  static async bulkDeleteLinks(userId: string, linkIds: string[]) {
    const links = await prisma.link.findMany({
      where: {
        id: { in: linkIds },
        userId,
      },
    });

    await prisma.link.deleteMany({
      where: {
        id: { in: linkIds },
        userId,
      },
    });

    for (const link of links) {
      await redis.del(`link:${link.shortCode}`);
      if (link.customAlias) await redis.del(`link:${link.customAlias}`);
    }

    return { count: links.length };
  }
}
