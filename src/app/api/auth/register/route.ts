import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";
import { getDb, isDatabaseConfigured, newId } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { createSessionForUser } from "@/lib/auth";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().email("Valid email address is required"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, "register", 5, 60 * 60 * 1000);
  if (limited) return limited;
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "MongoDB is not configured. Set MONGODB_URI in .env." },
      { status: 503 }
    );
  }

  try {
    const parsed = registerSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration details" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const db = await getDb();
    const profiles = db.collection("profiles");

    const existing = await profiles.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const now = new Date();
    const userId = newId();
    await profiles.insertOne({
      _id: userId,
      email,
      fullName: parsed.data.fullName,
      phone: null,
      avatarUrl: null,
      passwordHash: hashPassword(parsed.data.password),
      role: "CUSTOMER",
      createdAt: now,
      updatedAt: now,
    } as never);

    await createSessionForUser(userId);

    return NextResponse.json(
      {
        ok: true,
        user: {
          id: userId,
          email,
          fullName: parsed.data.fullName,
          role: "CUSTOMER",
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
