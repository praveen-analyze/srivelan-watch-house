import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { createSessionForUser } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email("Valid email address is required"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, "login", 10, 15 * 60 * 1000);
  if (limited) return limited;
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "MongoDB is not configured. Set MONGODB_URI in .env." },
      { status: 503 }
    );
  }

  try {
    const parsed = loginSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid login details" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const db = await getDb();
    const profile = await db.collection<{
      _id: string;
      email: string;
      fullName?: string | null;
      passwordHash?: string;
      role?: "CUSTOMER" | "ADMIN";
    }>("profiles").findOne({ email });

    if (!profile || !profile.passwordHash || !verifyPassword(parsed.data.password, profile.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await createSessionForUser(profile._id);

    return NextResponse.json({
      ok: true,
      user: {
        id: profile._id,
        email: profile.email,
        fullName: profile.fullName ?? null,
        role: profile.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
