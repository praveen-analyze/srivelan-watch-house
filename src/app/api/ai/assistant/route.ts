import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { queryShopProducts, type ShopFilterParams } from "@/lib/catalog";

function extractIntentFilters(text: string): {
  filters: ShopFilterParams;
  occasionNote: string;
} {
  const lower = text.toLowerCase();
  const filters: ShopFilterParams = { limit: 3 };

  // Budget like "under 300", "below ₹200", "within 500"
  const kMatch = lower.match(/(?:under|below|within|less than)\s*(?:₹|rs\.?)?\s*(\d+)\s*k/);
  const numMatch = lower.match(/(?:under|below|within|less than)\s*(?:₹|rs\.?)?\s*([\d,]+)/);
  if (kMatch) {
    filters.maxPrice = Number(kMatch[1]) * 1000;
  } else if (numMatch) {
    filters.maxPrice = Number(numMatch[1].replace(/,/g, ""));
  }

  if (/\b(women|woman|ladies|wife|girlfriend|her)\b/.test(lower)) {
    filters.gender = "WOMEN";
  } else if (/\b(men|man|mens|husband|boyfriend|him|gent)\b/.test(lower)) {
    filters.gender = "MEN";
  }

  if (/\b(kid|kids|child|children)\b/.test(lower) || /\b(boy|girl)\b/.test(lower)) {
    filters.category = "kids";
  } else if (lower.includes("digital") || /\bled\b/.test(lower) || lower.includes("alarm")) {
    filters.category = "digital";
  } else if (lower.includes("sport") || lower.includes("gym") || /\brun/.test(lower)) {
    filters.category = "sports";
  } else if (lower.includes("analog") || lower.includes("formal") || lower.includes("office") || lower.includes("classic")) {
    filters.category = "analog";
  }

  let occasionNote = "your budget";
  if (lower.includes("gift")) {
    occasionNote = "a gift";
  } else if (lower.includes("office") || lower.includes("daily")) {
    occasionNote = "everyday wear";
  }

  return { filters, occasionNote };
}

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, "ai-assistant", 20, 10 * 60 * 1000);
  if (limited) return limited;
  try {
    const { message: rawMessage } = await req.json();
    const message = typeof rawMessage === "string" ? rawMessage.slice(0, 500) : rawMessage;
    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const { filters, occasionNote } = extractIntentFilters(message);
    let result = await queryShopProducts(filters);
    if (result.products.length === 0) {
      result = await queryShopProducts({ limit: 3, trending: true });
    }

    const products: any[] = result.products.slice(0, 3);
    const geminiKey = process.env.GEMINI_API_KEY;

    if (geminiKey) {
      try {
        const catalogContext = products
          .map(
            (p) =>
              `- ${p.name} (${p.brand.name}, ₹${p.discountPrice ?? p.price}, ${p.specification?.movement ?? "Precision"})`
          )
          .join("\n");

        const resp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are a friendly helper at Sree Velan Watch House, a budget watch shop where every watch costs between Rs 50 and Rs 500. Answer the customer's question simply in 2-3 sentences, referencing ONLY these real available watches:\n${catalogContext}\n\nClient message: ${message}`,
                    },
                  ],
                },
              ],
            }),
          }
        );

        if (resp.ok) {
          const data = await resp.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            return NextResponse.json({ reply: text, products });
          }
        }
      } catch {
        // Fallback to structured response below
      }
    }

    const reply = `For ${occasionNote}, here are some watches from our shop. Every watch costs between ₹50 and ₹500.`;

    return NextResponse.json({ reply, products });
  } catch {
    return NextResponse.json(
      { error: "Unable to process assistant request." },
      { status: 500 }
    );
  }
}


