import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, isDatabaseConfigured, newId } from "@/lib/db";
import { getCurrentUserProfile } from "@/lib/auth";
import { addressKey, dedupeAddresses } from "@/lib/addresses";

const addressSchema = z.object({
  fullName: z.string().trim().min(2),
  phone: z.string().trim().min(8),
  addressLine1: z.string().trim().min(4),
  addressLine2: z.string().trim().optional(),
  city: z.string().trim().min(2),
  state: z.string().trim().min(2),
  postalCode: z.string().trim().regex(/^\d{6}$/),
  country: z.string().trim().default("India"),
  isDefault: z.boolean().optional(),
});

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ addresses: [] });
  }
  const user = await getCurrentUserProfile();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const db: any = await getDb();
    const addresses = await db.collection("addresses").find({ userId: user.id }).sort({ isDefault: -1, createdAt: -1 }).toArray();
    return NextResponse.json({ addresses: dedupeAddresses(addresses).map((a: any) => ({ ...a, id: a._id })) });
  } catch (err) {
    console.error("Addresses GET error:", err);
    return NextResponse.json({ error: "Failed to load addresses" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  const user = await getCurrentUserProfile();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const parsed = addressSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid address" }, { status: 400 });
    }
    const db: any = await getDb();
    const existingList: any[] = await db.collection("addresses").find({ userId: user.id }).toArray();
    const duplicate = existingList.find((a) => addressKey(a) === addressKey(parsed.data));
    if (duplicate) {
      return NextResponse.json({ address: { ...duplicate, id: duplicate._id }, duplicate: true });
    }
    if (parsed.data.isDefault) {
      await db.collection("addresses").updateMany({ userId: user.id }, { $set: { isDefault: false } });
    }
    const doc = { _id: newId(), userId: user.id, ...parsed.data, addressLine2: parsed.data.addressLine2 || null, isDefault: Boolean(parsed.data.isDefault), createdAt: new Date(), updatedAt: new Date() };
    await db.collection("addresses").insertOne(doc as any);
    return NextResponse.json({ address: { ...doc, id: doc._id } });
  } catch (err) {
    console.error("Address POST error:", err);
    return NextResponse.json({ error: "Failed to save address" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  const user = await getCurrentUserProfile();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Address id required" }, { status: 400 });
  }
  try {
    const db = await getDb();
    await db.collection("addresses").deleteMany({ _id: id, userId: user.id } as never);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Address DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete address" }, { status: 500 });
  }
}



