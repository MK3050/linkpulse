import { describe, it, expect } from "vitest";
import { signupSchema, loginSchema } from "../validators/auth.schema";
import { createLinkSchema } from "../validators/link.schema";

describe("Zod Validation Schemas", () => {
  it("should validate signup payload", () => {
    const valid = signupSchema.safeParse({
      name: "John Doe",
      email: "john@example.com",
      password: "Password123",
    });
    expect(valid.success).toBe(true);

    const invalidEmail = signupSchema.safeParse({
      name: "John",
      email: "invalid-email",
      password: "Password123",
    });
    expect(invalidEmail.success).toBe(false);

    const weakPassword = signupSchema.safeParse({
      name: "John",
      email: "john@example.com",
      password: "weak",
    });
    expect(weakPassword.success).toBe(false);
  });

  it("should validate link creation payload", () => {
    const validLink = createLinkSchema.safeParse({
      originalUrl: "https://example.com/some/long/path",
      customAlias: "promo-2026",
      title: "Summer Campaign",
    });
    expect(validLink.success).toBe(true);

    const invalidUrl = createLinkSchema.safeParse({
      originalUrl: "not-a-url",
    });
    expect(invalidUrl.success).toBe(false);
  });
});
