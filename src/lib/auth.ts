import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { getDb, isDatabaseConfigured } from "@/lib/db";

export const SESSION_COOKIE_NAME = "aurelia_session";
const SESSION_TTL_DAYS = 14;

export interface AuthenticatedProfile {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN";
}

export async function createSessionForUser(userId: string): Promise<string> {
  const db = await getDb();
  const token = randomBytes(32).toString("hex");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await db.collection("sessions").insertOne({
    _id: token,
    userId,
    createdAt: now,
    expiresAt,
  } as never);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" || (process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") ?? false),
    path: "/",
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
  });

  return token;
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token && isDatabaseConfigured()) {
    try {
      const db = await getDb();
      await db.collection("sessions").deleteOne({ _id: token } as never);
    } catch {
      // ignore cleanup errors
    }
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUserProfile(): Promise<AuthenticatedProfile | null> {
  if (!isDatabaseConfigured()) return null;

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const db = await getDb();
    const session = await db.collection<{ _id: string; userId: string; expiresAt: Date }>("sessions").findOne({
      _id: token,
    });

    if (!session || new Date(session.expiresAt) < new Date()) {
      if (session) {
        await db.collection("sessions").deleteOne({ _id: token } as never);
      }
      return null;
    }

    const profile = await db.collection<{
      _id: string;
      email: string;
      fullName?: string | null;
      phone?: string | null;
      role?: "CUSTOMER" | "ADMIN";
    }>("profiles").findOne({ _id: session.userId });

    if (!profile) return null;

    return {
      id: profile._id,
      email: profile.email,
      fullName: profile.fullName ?? null,
      phone: profile.phone ?? null,
      role: profile.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
    };
  } catch (err) {
    console.error("Auth session lookup error:", err);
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
