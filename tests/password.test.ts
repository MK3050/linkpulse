import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "../lib/auth/password";

describe("Password Hashing", () => {
  it("should hash and verify password correctly", async () => {
    const rawPassword = "SuperSecretPassword123!";
    const hash = await hashPassword(rawPassword);

    expect(hash).not.toBe(rawPassword);
    const isValid = await verifyPassword(rawPassword, hash);
    expect(isValid).toBe(true);

    const isWrong = await verifyPassword("WrongPassword123", hash);
    expect(isWrong).toBe(false);
  });
});
