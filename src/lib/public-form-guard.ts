import "server-only";
import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { getClientIp } from "@/lib/auth/request";

export function isHoneypotTriggered(body: unknown): boolean {
  if (!body || typeof body !== "object") return false;
  const record = body as Record<string, unknown>;
  for (const key of ["website", "companyWebsite", "hp"]) {
    const val = record[key];
    if (typeof val === "string" && val.trim().length > 0) {
      return true;
    }
  }
  return false;
}

export async function enforceIpRateLimit(
  request: Request,
  scope: "inquiry" | "booking" | "newsletter",
  maxAttempts = 6,
  windowMs = 15 * 60 * 1000
): Promise<NextResponse | null> {
  const ip = getClientIp(request);
  const ipCheck = await checkRateLimit(
    `${scope}:ip:${ip}`,
    maxAttempts,
    windowMs
  );
  if (!ipCheck.allowed) {
    const mins = Math.max(1, Math.ceil(ipCheck.retryAfterSec / 60));
    return NextResponse.json(
      {
        ok: false,
        error: `Too many requests from your connection. Please wait about ${mins} minute${
          mins === 1 ? "" : "s"
        } and try again.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(ipCheck.retryAfterSec) },
      }
    );
  }
  return null;
}

export async function enforceEmailRateLimit(
  scope: "inquiry" | "booking" | "newsletter",
  email: string,
  maxAttempts = 4,
  windowMs = 60 * 60 * 1000
): Promise<NextResponse | null> {
  const emailNormalized = email.trim().toLowerCase();
  if (!emailNormalized) return null;

  const emailCheck = await checkRateLimit(
    `${scope}:email:${emailNormalized}`,
    maxAttempts,
    windowMs
  );
  if (!emailCheck.allowed) {
    const mins = Math.max(1, Math.ceil(emailCheck.retryAfterSec / 60));
    return NextResponse.json(
      {
        ok: false,
        error: `Too many recent submissions for this email. Please try again in about ${mins} minute${
          mins === 1 ? "" : "s"
        }.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(emailCheck.retryAfterSec) },
      }
    );
  }
  return null;
}
