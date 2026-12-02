import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getRazorpayClient,
  getRazorpayPublicKeyId,
  isRazorpayConfigured,
} from "@/lib/razorpay";

const createOrderSchema = z.object({
  amount: z.number().int().min(100, "Minimum amount is 100 paise"),
  currency: z.string().trim().min(3).max(5).default("INR"),
  receipt: z.string().trim().max(40).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order parameters" },
        { status: 400 }
      );
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        { error: "Razorpay credentials are not configured" },
        { status: 500 }
      );
    }

    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: parsed.data.amount,
      currency: parsed.data.currency,
      receipt: parsed.data.receipt || `rcpt_${Date.now()}`,
    });

    return NextResponse.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: getRazorpayPublicKeyId(),
    });
  } catch (err: unknown) {
    const statusCode =
      typeof err === "object" && err !== null && "statusCode" in err
        ? Number((err as { statusCode?: number }).statusCode)
        : 500;
    console.error("Razorpay /api/create-order error:", err);
    return NextResponse.json(
      { error: statusCode === 401 ? "Razorpay authentication failed" : "Failed to create order" },
      { status: statusCode === 401 ? 401 : 500 }
    );
  }
}
