import { UAParser } from "ua-parser-js";
import { createHash } from "crypto";

export interface ClickMetaData {
  ip: string;
  country: string;
  city: string;
  device: string;
  browser: string;
  os: string;
  referrer: string;
  userAgent: string;
}

export function parseClickInfo(req: Request): ClickMetaData {
  const userAgent = req.headers.get("user-agent") || "";
  const parser = new UAParser(userAgent);
  const result = parser.getResult();

  // Extract IP
  const rawIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1";

  // Hash IP for GDPR compliance & privacy
  const ip = createHash("sha256").update(rawIp + "linkpulse_salt").digest("hex").slice(0, 16);

  // Extract Geo Data from Vercel / Cloudflare / Custom headers
  const country =
    req.headers.get("x-vercel-ip-country") ||
    req.headers.get("cf-ipcountry") ||
    "United States";

  const city =
    req.headers.get("x-vercel-ip-city") ||
    req.headers.get("cf-ipcity") ||
    "Unknown";

  // Extract Referrer
  const rawReferrer = req.headers.get("referer") || req.headers.get("referrer") || "Direct";
  let referrer = "Direct";
  if (rawReferrer && rawReferrer !== "Direct") {
    try {
      const url = new URL(rawReferrer);
      referrer = url.hostname.replace(/^www\./, "");
    } catch {
      referrer = "Direct";
    }
  }

  // Determine Device type
  const rawDevice = result.device.type || "desktop";
  let device = "Desktop";
  if (rawDevice === "mobile") device = "Mobile";
  else if (rawDevice === "tablet") device = "Tablet";

  // Determine Browser
  const browser = result.browser.name || "Unknown Browser";

  // Determine OS
  const os = result.os.name || "Unknown OS";

  return {
    ip,
    country,
    city,
    device,
    browser,
    os,
    referrer,
    userAgent: userAgent.slice(0, 255),
  };
}
