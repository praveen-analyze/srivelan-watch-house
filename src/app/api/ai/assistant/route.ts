import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { queryShopProducts, type ShopFilterParams } from "@/lib/catalog";

function extractIntentFilters(text: string): {
  filters: ShopFilterParams;
  occasionNote: string;
} {
  const lower = text.toLowerCase();
  const filters: ShopFilterParams = { limit: 3 };

  // Extract budget numbers like "30000", "30,000", "30k"
  const kMatch = lower.match(/under\s*₹?\s*(\d+)\s*k/);
  const numMatch = lower.match(/under\s*₹?\s*([\d,]+)/);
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

  if (lower.includes("automatic") || lower.includes("mechanical")) {
    filters.category = "automatic";
  } else if (lower.includes("diver") || lower.includes("swim")) {
    filters.category = "diver";
  } else if (lower.includes("chrono")) {
    filters.category = "chronograph";
  } else if (lower.includes("dress") || lower.includes("formal") || lower.includes("wedding")) {
    filters.category = "dress";
  } else if (lower.includes("luxury") || lower.includes("swiss")) {
    filters.luxury = true;
  }

  for (const brand of ["tissot", "seiko", "citizen", "casio", "rado", "longines", "titan", "fossil", "omega"]) {
    if (lower.includes(brand)) {
      filters.brand = brand;
      break;
    }
  }

  let occasionNote = "our curated collection";
  if (lower.includes("wedding") || lower.includes("formal")) {
    occasionNote = "formal and milestone occasions";
  } else if (lower.includes("gift")) {
    occasionNote = "memorable gifting";
  } else if (lower.includes("office") || lower.includes("daily")) {
    occasionNote = "daily office elegance";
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
                      text: `You are a refined luxury horologist concierge at Sree Velan Watch House. Answer the client's question concisely (2-3 sentences) referencing ONLY these real available watches:\n${catalogContext}\n\nClient message: ${message}`,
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

    const lower = message.toLowerCase();
    let reply = `For ${occasionNote}, I recommend starting with these authentic timepieces from our vault—each backed by an official manufacturer warranty.`;
    if (lower.includes("powermatic") && lower.includes("solar")) {
      reply =
        "Powermatic 80 is a Swiss mechanical automatic caliber offering an 80-hour weekend-proof reserve powered by wrist motion, whereas Solar (such as Seiko Solar or Citizen Eco-Drive) converts ambient light into quartz precision with months of reserve and zero battery changes.";
    }

    return NextResponse.json({ reply, products });
  } catch {
    return NextResponse.json(
      { error: "Unable to process assistant request." },
      { status: 500 }
    );
  }
}


