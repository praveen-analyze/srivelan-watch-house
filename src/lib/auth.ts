import { cookies } from "next/headers";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { signJwt, verifyJwt } from "@/lib/jwt";

export const SESSION_COOKIE_NAME = "aurelia_session";
const SESSION_TTL_SECONDS = 14 * 24 * 60 * 60;

export interface AuthenticatedProfile {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN";
}

/**
 * Issues a signed HS256 JWT stored in an HttpOnly cookie (stateless — no DB sessions collection needed).
 */
export async function createSessionForUser(userId: string): Promise<string> {
  const db = await getDb();
  const profile = await db
    .collection<{
      _id: string;
      email: string;
      role?: "CUSTOMER" | "ADMIN";
    }>("profiles")
    .findOne({ _id: userId });

  if (!profile) {
    throw new Error("USER_NOT_FOUND");
  }

  const token = signJwt(
    {
      sub: profile._id,
      email: profile.email,
      role: profile.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
    },
    SESSION_TTL_SECONDS
  );

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure:
      process.env.NODE_ENV === "production" ||
      (process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") ?? false),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });

  return token;
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Verifies the HS256 JWT cookie and re-checks the user's current role/existence in MongoDB
 * so deleted accounts or demoted admins lose access immediately.
 */
export async function getCurrentUserProfile(): Promise<AuthenticatedProfile | null> {
  if (!isDatabaseConfigured()) return null;

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = verifyJwt(token);
    if (!payload) return null;

    const db = await getDb();
    const profile = await db
      .collection<{
        _id: string;
        email: string;
        fullName?: string | null;
        phone?: string | null;
        role?: "CUSTOMER" | "ADMIN";
      }>("profiles")
      .findOne({ _id: payload.sub });

    if (!profile) return null;

    return {
      id: profile._id,
      email: profile.email,
      fullName: profile.fullName ?? null,
      phone: profile.phone ?? null,
      role: profile.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
    };
  } catch (err) {
    console.error("JWT auth lookup error:", err);
    return null;
  }
}

export async function requireAuthenticatedUser(): Promise<AuthenticatedProfile> {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    throw new Error("UNAUTHORIZED");
  }
  return profile;
}

export async function requireAdminUser(): Promise<AuthenticatedProfile> {
  const profile = await requireAuthenticatedUser();
  if (profile.role !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }
  return profile;
}
