import { createHmac, timingSafeEqual } from "crypto";

/**
 * Lightweight, zero-dependency RFC 7519 HS256 JWT signing & verification.
 * Uses Node's built-in `crypto` with constant-time signature comparison.
 */

export interface JwtPayload {
  sub: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
  iat: number;
  exp: number;
}

const HEADER_B64 = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET must be configured (at least 16 characters) in production.");
  }
  // Safe dev fallback so local development does not crash if .env.local hasn't been restarted yet.
  return "dev-only-jwt-secret-change-in-production-env-local";
}

function signSegment(input: string, secret: string): string {
  return createHmac("sha256", secret).update(input).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function signJwt(
  claims: Omit<JwtPayload, "iat" | "exp">,
  expiresInSeconds = 14 * 24 * 60 * 60
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: JwtPayload = {
    ...claims,
    iat: nowSec,
    exp: nowSec + expiresInSeconds,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const data = `${HEADER_B64}.${payloadB64}`;
  const sig = signSegment(data, getJwtSecret());
  return `${data}.${sig}`;
}

export function verifyJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, sigB64] = parts;
    if (!headerB64 || !payloadB64 || !sigB64) return null;

    // Enforce HS256 explicitly to prevent algorithm-confusion attacks.
    const header = JSON.parse(Buffer.from(headerB64, "base64url").toString("utf8")) as {
      alg?: string;
      typ?: string;
    };
    if (header.alg !== "HS256") return null;

    const expectedSig = signSegment(`${headerB64}.${payloadB64}`, getJwtSecret());
    if (!safeEqual(sigB64, expectedSig)) return null;

    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as JwtPayload;
    if (!payload.sub || !payload.email || typeof payload.exp !== "number") return null;
    if (payload.exp <= Math.floor(Date.now() / 1000)) return null;

    return {
      sub: String(payload.sub),
      email: String(payload.email),
      role: payload.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
      iat: Number(payload.iat) || 0,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}
