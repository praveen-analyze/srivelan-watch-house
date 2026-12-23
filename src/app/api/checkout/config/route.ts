import { NextResponse } from "next/server";
import { isRazorpayConfigured } from "@/lib/razorpay";

/** Tells checkout which payment method to offer. Never exposes any secret. */
export async function GET() {
  return NextResponse.json({ razorpay: isRazorpayConfigured() });
}
