const RESERVED_KEYWORDS = new Set([
  "api",
  "login",
  "signup",
  "logout",
  "dashboard",
  "links",
  "analytics",
  "settings",
  "admin",
  "terms",
  "privacy",
  "about",
  "pricing",
  "faq",
  "help",
  "p",
  "static",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

const ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export function generateShortCode(length = 7): string {
  let result = "";
  const charactersLength = ALPHABET.length;
  for (let i = 0; i < length; i++) {
    result += ALPHABET.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
}

export function isReservedCode(code: string): boolean {
  return RESERVED_KEYWORDS.has(code.toLowerCase());
}

export function isValidCustomAlias(alias: string): boolean {
  // 3-30 characters, alphanumeric, hyphens, underscores
  const regex = /^[a-zA-Z0-9_-]{3,30}$/;
  return regex.test(alias) && !isReservedCode(alias);
}
