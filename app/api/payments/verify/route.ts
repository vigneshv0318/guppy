import crypto from "node:crypto";

import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json({ verified: true, isMock: true });
    }

    const payload = `${body.razorpay_order_id}|${body.razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(payload)
      .digest("hex");

    return NextResponse.json({
      verified: expectedSignature === body.razorpay_signature,
    });
  } catch (error) {
    return NextResponse.json(
      {
        verified: false,
        error: error instanceof Error ? error.message : "Verification failed.",
      },
      { status: 500 }
    );
  }
}
