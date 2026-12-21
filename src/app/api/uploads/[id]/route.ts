import { NextRequest, NextResponse } from "next/server";
import { Binary } from "mongodb";
import { getDb, isDatabaseConfigured } from "@/lib/db";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const db = await getDb();
    const doc = await db.collection<{
      _id: string;
      contentType?: string;
      data?: Buffer | Binary | Uint8Array;
    }>("uploads").findOne({ _id: id });

    if (!doc || !doc.data) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }

    let bytes: Uint8Array;
    if (doc.data instanceof Binary) {
      bytes = new Uint8Array(doc.data.buffer);
    } else if (Buffer.isBuffer(doc.data)) {
      bytes = new Uint8Array(doc.data);
    } else if (doc.data instanceof Uint8Array) {
      bytes = doc.data;
    } else {
      return NextResponse.json({ error: "Invalid image data" }, { status: 500 });
    }

    const contentType = doc.contentType || "application/octet-stream";
    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(bytes.byteLength),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    console.error("Serve upload error:", err);
    return NextResponse.json({ error: "Failed to load image" }, { status: 500 });
  }
}
