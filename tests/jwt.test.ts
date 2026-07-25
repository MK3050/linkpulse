import { describe, it, expect } from "vitest";
import { signAccessToken, verifyAccessToken, signRefreshToken, verifyRefreshToken } from "../lib/auth/jwt";

describe("JWT Utilities", () => {
  it("should sign and verify access token", async () => {
    const payload = { userId: "user-123", email: "user@example.com", name: "User Test" };
    const token = await signAccessToken(payload);

    expect(typeof token).toBe("string");
    const decoded = await verifyAccessToken(token);

    expect(decoded).not.toBeNull();
    expect(decoded?.userId).toBe(payload.userId);
    expect(decoded?.email).toBe(payload.email);
  });

  it("should sign and verify refresh token", async () => {
    const payload = { userId: "user-123" };
    const token = await signRefreshToken(payload);

    expect(typeof token).toBe("string");
    const decoded = await verifyRefreshToken(token);

    expect(decoded).not.toBeNull();
    expect(decoded?.userId).toBe(payload.userId);
  });
});
