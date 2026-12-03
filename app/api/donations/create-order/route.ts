import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  getRazorpayClient,
  getRazorpayPublicKeyId,
  isRazorpayConfigured,
} from "@/lib/razorpay";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { maskPan } from "@/lib/crypto";
import { createDonationOrderSchema } from "@/lib/validations/schemas";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`donate-order:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please wait a minute." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = createDonationOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid donation details" },
        { status: 400 }
      );
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          error:
            "Razorpay credentials are not configured. Set NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.",
        },
        { status: 500 }
      );
    }

    const amountInPaise = parsed.data.amountInr * 100;
    if (amountInPaise < 100) {
      return NextResponse.json({ error: "Minimum amount is 100 paise (INR 1)" }, { status: 400 });
    }

    const referenceCode = `AYK-DON-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: referenceCode,
      notes: {
        purpose: parsed.data.purpose,
        projectId: parsed.data.projectId || "",
      },
    });

    let donationId: string | null = null;
    let accountCreated = false;

    if (isDatabaseConfigured()) {
      try {
        const currentUser = await getCurrentUser(request);
        let targetUserId = currentUser?.id ?? null;
        const normalizedEmail = parsed.data.donorEmail.toLowerCase();

        // Auto-create or link donor's Member account when donating
        if (!targetUserId) {
          let existingUser = await prisma.user.findUnique({
            where: { email: normalizedEmail },
          });

          if (!existingUser) {
            let supabaseId = `pending_${crypto.randomUUID()}`;
            try {
              const adminSupabase = createAdminSupabaseClient();
              const tempPassword = crypto.randomBytes(16).toString("hex");
              const { data: createdAuth } = await adminSupabase.auth.admin.createUser({
                email: normalizedEmail,
                password: tempPassword,
                email_confirm: true,
                user_metadata: {
                  fullName: parsed.data.donorName,
                  phone: parsed.data.donorPhone || "",
                  accountType: "MEMBER",
                },
              });
              if (createdAuth?.user?.id) {
                supabaseId = createdAuth.user.id;
                accountCreated = true;
              }
            } catch {
              // Supabase service role key optional; DB record still created cleanly
            }

            const memberCode = `AYK-MEM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
            existingUser = await prisma.user.create({
              data: {
                supabaseId,
                email: normalizedEmail,
                fullName: parsed.data.donorName,
                phone: parsed.data.donorPhone || null,
                role: "MEMBER",
                member: {
                  create: {
                    memberCode,
                    status: "APPROVED",
                    joinedAt: new Date(),
                  },
                },
              },
            });
            accountCreated = true;
          }

          targetUserId = existingUser.id;
        }

        const donation = await prisma.donation.create({
          data: {
            userId: targetUserId,
            projectId: parsed.data.projectId || null,
            donorName: parsed.data.donorName,
            donorEmail: normalizedEmail,
            donorPhone: parsed.data.donorPhone || null,
            donorPan: maskPan(parsed.data.donorPan),
            amountInPaise,
            currency: "INR",
            purpose: parsed.data.purpose,
            referenceCode,
            isAnonymous: parsed.data.isAnonymous,
            status: "PENDING",
            payment: {
              create: {
                provider: "RAZORPAY",
                razorpayOrderId: order.id,
                status: "CREATED",
              },
            },
          },
        });
        donationId = donation.id;
      } catch (dbErr) {
        console.warn("Database persistence skipped for order:", dbErr);
      }
    }

    return NextResponse.json({
      donationId,
      accountCreated,
      referenceCode,
      orderId: order.id,
      order_id: order.id,
      amountInPaise: order.amount,
      amount: order.amount,
      currency: order.currency,
      keyId: getRazorpayPublicKeyId(),
    });
  } catch (err: unknown) {
    const statusCode =
      typeof err === "object" && err !== null && "statusCode" in err
        ? Number((err as { statusCode?: number }).statusCode)
        : 500;
    console.error("Create donation order error:", err);
    return NextResponse.json(
      { error: statusCode === 401 ? "Razorpay authentication failed" : "Unable to create order" },
      { status: statusCode === 401 ? 401 : 500 }
    );
  }
}
