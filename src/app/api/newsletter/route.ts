import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";
import { getDb, isDatabaseConfigured } from "@/lib/db";

const schema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, "newsletter", 5, 10 * 60 * 1000);
  if (limited) return limited;
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database connection required to save newsletter subscribers." },
      { status: 503 }
    );
  }

  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email address" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const db: any = await getDb();
    await db.collection("newsletter_subscribers").updateOne(
      { email },
      { $set: { email, isActive: true, updatedAt: new Date() }, $setOnInsert: { _id: crypto.randomUUID(), createdAt: new Date() } },
      { upsert: true }
    );

    return NextResponse.json({
      ok: true,
      message: "Thank you for joining the Sree Velan Collector Circle.",
    });
  } catch (err) {
    console.error("Newsletter error:", err);
    return NextResponse.json(
      { error: "Unable to subscribe right now." },
      { status: 500 }
    );
  }
}



