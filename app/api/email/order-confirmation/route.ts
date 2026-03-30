import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const order = await request.json();

    if (
      !process.env.EMAILJS_SERVICE_ID ||
      !process.env.EMAILJS_TEMPLATE_ID ||
      !process.env.EMAILJS_PUBLIC_KEY
    ) {
      return NextResponse.json({ sent: false, skipped: true });
    }

    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        service_id: process.env.EMAILJS_SERVICE_ID,
        template_id: process.env.EMAILJS_TEMPLATE_ID,
        user_id: process.env.EMAILJS_PUBLIC_KEY,
        template_params: {
          customer_name: order.shippingAddress?.fullName,
          customer_email: order.shippingAddress?.email,
          order_id: order.id,
          order_total: order.total,
          order_items: Array.isArray(order.items)
            ? order.items
                .map((item: { name: string; quantity: number }) => `${item.name} x ${item.quantity}`)
                .join(", ")
            : "",
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ sent: false, error: errorText }, { status: 500 });
    }

    return NextResponse.json({ sent: true });
  } catch (error) {
    return NextResponse.json(
      {
        sent: false,
        error: error instanceof Error ? error.message : "Email request failed.",
      },
      { status: 500 }
    );
  }
}
