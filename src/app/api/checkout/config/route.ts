import { NextResponse } from "next/server";
import { getMerchantName, getMerchantUpiId } from "@/lib/upi";

/** Tells checkout which payment method and merchant UPI display details to use. */
export async function GET() {
  return NextResponse.json({
    method: "UPI",
    razorpay: false,
    merchantUpiId: getMerchantUpiId(),
    merchantName: getMerchantName(),
  });
}
