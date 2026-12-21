import { NextRequest, NextResponse } from "next/server";
import { Binary } from "mongodb";
import { requireAdminUser } from "@/lib/auth";
import { getDb, isDatabaseConfigured, newId } from "@/lib/db";

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

function matchesImageSignature(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mime === "image/gif") {
    return buf.subarray(0, 4).toString("ascii") === "GIF8";
  }
  if (mime === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mime === "image/avif") {
    return (
      buf.subarray(4, 8).toString("ascii") === "ftyp" &&
      ["avif", "avis", "mif1"].includes(buf.subarray(8, 12).toString("ascii"))
    );
  }
  return false;
}

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    await requireAdminUser();
  } catch (err) {
    const code = err instanceof Error && err.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json({ error: "Admin access required" }, { status: code });
  }

  try {
    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please choose an image file" }, { status: 400 });
    }

    const mime = file.type.toLowerCase();
    if (!ALLOWED_TYPES[mime]) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WEBP, GIF, or AVIF images are supported" },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be between 1 byte and 4 MB" },
        { status: 400 }
      );
    }

    const buf = Buffer.from(await file.arrayBuffer());
    if (!matchesImageSignature(buf, mime)) {
      return NextResponse.json(
        { error: "Invalid image file content" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const id = newId();
    await db.collection("uploads").insertOne({
      _id: id,
      filename: file.name.slice(0, 120),
      contentType: mime,
      size: buf.length,
      data: new Binary(buf),
      createdAt: new Date(),
    } as never);

    return NextResponse.json({ ok: true, id, url: `/api/uploads/${id}` }, { status: 201 });
  } catch (err) {
    console.error("Image upload error:", err);
    return NextResponse.json({ error: "Failed to upload image" }, { status: 500 });
  }
}
