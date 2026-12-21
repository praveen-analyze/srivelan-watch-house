import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";
import { getDb, isDatabaseConfigured, newId } from "@/lib/db";

const schema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(8, "Valid phone number is required"),
  brand: z.string().trim().min(2, "Watch brand is required"),
  watchModel: z.string().trim().optional(),
  serviceType: z.string().trim().min(2),
  preferredStore: z.string().trim().optional(),
  message: z.string().trim().min(5, "Please describe the service needed"),
});

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, "enquiry", 5, 10 * 60 * 1000);
  if (limited) return limited;
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database connection required to submit service enquiries." },
      { status: 503 }
    );
  }

  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid enquiry details" },
        { status: 400 }
      );
    }

    const db: any = await getDb();
    const enquiry = {
      _id: newId(),
      ...parsed.data,
      watchModel: parsed.data.watchModel || null,
      preferredStore: parsed.data.preferredStore || null,
      status: "NEW",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await db.collection("service_enquiries").insertOne(enquiry as any);

    return NextResponse.json(
      { ok: true, enquiryId: enquiry._id, message: "Service enquiry received. Our team will contact you shortly." },
      { status: 201 }
    );
  } catch (err) {
    console.error("Service enquiry error:", err);
    return NextResponse.json({ error: "Unable to submit enquiry." }, { status: 500 });
  }
}



