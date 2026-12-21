import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    await requireAdminUser();
  } catch (err) {
    const code = err instanceof Error && err.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json({ error: "Admin authorization required" }, { status: code });
  }

  const { name, brand, movement, caseMaterial, dialColor, waterResistance } =
    await req.json();

  if (!name) {
    return NextResponse.json({ error: "Watch name is required" }, { status: 400 });
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const prompt = `Write simple, friendly copy for a budget watch (priced Rs 50 to Rs 500) in JSON with keys shortSummary, description, seoTitle, seoDescription for:\nWatch: ${name}\nBrand: ${brand}\nMovement: ${movement}\nCase: ${caseMaterial}\nDial: ${dialColor}\nWater Resistance: ${waterResistance}`;
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      if (resp.ok) {
        const data = await resp.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          return NextResponse.json(JSON.parse(raw));
        }
      }
    } catch {
      // fallback below
    }
  }

  return NextResponse.json({
    shortSummary: `${brand} ${name} with a ${caseMaterial || "durable"} case, ${dialColor || "clear"} dial and ${movement || "quartz"} movement.`,
    description: `The ${name} pairs a ${caseMaterial || "light alloy"} case with a ${dialColor || "clear"} dial and ${waterResistance || "splash"} water resistance. Easy on your pocket, from Sree Velan Watch House.`,
    seoTitle: `${name} | Budget ${brand} Watches | Sree Velan Watch House`,
    seoDescription: `Shop the ${brand} ${name} with ${movement || "quartz"} movement. Budget friendly price, delivery across India.`,
  });
}

