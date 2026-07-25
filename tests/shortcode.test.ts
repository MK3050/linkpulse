import { describe, it, expect } from "vitest";
import { generateShortCode, isReservedCode, isValidCustomAlias } from "../lib/utils/shortcode";

describe("Shortcode Utilities", () => {
  it("should generate shortcode of default length 7", () => {
    const code = generateShortCode();
    expect(code).toHaveLength(7);
    expect(typeof code).toBe("string");
  });

  it("should generate shortcode of specified length", () => {
    const code = generateShortCode(10);
    expect(code).toHaveLength(10);
  });

  it("should identify reserved keywords", () => {
    expect(isReservedCode("api")).toBe(true);
    expect(isReservedCode("LOGIN")).toBe(true);
    expect(isReservedCode("dashboard")).toBe(true);
    expect(isReservedCode("my-random-link")).toBe(false);
  });

  it("should validate custom aliases correctly", () => {
    expect(isValidCustomAlias("valid-alias_123")).toBe(true);
    expect(isValidCustomAlias("ab")).toBe(false); // too short
    expect(isValidCustomAlias("api")).toBe(false); // reserved
    expect(isValidCustomAlias("invalid slug with spaces")).toBe(false);
  });
});
