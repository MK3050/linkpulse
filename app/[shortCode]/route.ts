import { NextRequest, NextResponse } from "next/server";
import { LinkService } from "@/services/link.service";
import { parseClickInfo } from "@/lib/analytics/parser";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ shortCode: string }> }
) {
  try {
    const { shortCode } = await params;

    // Resolve Link (Redis Cache first -> DB fallback)
    const link = await LinkService.resolveLink(shortCode);

    if (!link) {
      return NextResponse.json({ error: "Link not found" }, { status: 404 });
    }

    // Check if link is active
    if (!link.isActive) {
      return NextResponse.json(
        { error: "This short link has been disabled by its owner" },
        { status: 410 }
      );
    }

    // Check if link has expired
    if (link.expiresAt && new Date(link.expiresAt) <= new Date()) {
      return NextResponse.json(
        { error: "This short link has expired" },
        { status: 410 }
      );
    }

    // If password-protected, redirect to password entry page
    if (link.passwordHash) {
      const passwordUrl = new URL(`/p/${shortCode}`, req.url);
      return NextResponse.redirect(passwordUrl);
    }

    // Parse analytics metadata from request headers
    const clickMeta = parseClickInfo(req);

    // Record click asynchronously without blocking redirect performance
    LinkService.recordClick(link.id, clickMeta).catch((err) =>
      console.error("Async click tracking error:", err)
    );

    // Perform HTTP 302 Redirect
    return NextResponse.redirect(link.originalUrl, { status: 302 });
  } catch (error: any) {
    if (error.statusCode === 404) {
      return NextResponse.json({ error: "Link not found" }, { status: 404 });
    }
    console.error("Redirect Handler Error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
