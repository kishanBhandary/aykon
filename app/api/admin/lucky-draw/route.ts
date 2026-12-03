import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const createDrawSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().max(1000).optional(),
  ticketPriceInr: z.number().int().min(10).max(100_000).default(100),
  autoIssueOnTreeDonation: z.boolean().default(true),
  legalReviewChecked: z.boolean(),
  isEnabled: z.boolean(),
  drawDate: z.string().optional().nullable(),
});

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = createDrawSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid lucky draw details" },
        { status: 400 }
      );
    }

    if (parsed.data.isEnabled && !parsed.data.legalReviewChecked) {
      return NextResponse.json(
        { error: "Legal review must be confirmed before enabling a Lucky Draw." },
        { status: 400 }
      );
    }

    const draw = await prisma.luckyDraw.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description || null,
        ticketPriceInr: parsed.data.ticketPriceInr,
        autoIssueOnTreeDonation: parsed.data.autoIssueOnTreeDonation,
        legalReviewChecked: parsed.data.legalReviewChecked,
        isEnabled: parsed.data.isEnabled,
        enabledByAdminId: parsed.data.isEnabled ? admin.id : null,
        drawDate: parsed.data.drawDate ? new Date(parsed.data.drawDate) : null,
      },
    });

    await logAudit({
      actorId: admin.id,
      action: "LUCKY_DRAW_CREATED",
      entityType: "LuckyDraw",
      entityId: draw.id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ ok: true, draw }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to create lucky draw" }, { status: 500 });
  }
}

const patchDrawSchema = z.object({
  action: z.enum(["TOGGLE", "MARK_WINNER", "PICK_RANDOM_WINNER"]),
  drawId: z.string().cuid().optional(),
  ticketId: z.string().cuid().optional(),
  isEnabled: z.boolean().optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireRole([UserRole.ADMIN], request);
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const parsed = patchDrawSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    if (parsed.data.action === "TOGGLE" && parsed.data.drawId) {
      const existing = await prisma.luckyDraw.findUnique({
        where: { id: parsed.data.drawId },
      });
      if (!existing) {
        return NextResponse.json({ error: "Lucky Draw not found" }, { status: 404 });
      }
      if (parsed.data.isEnabled && !existing.legalReviewChecked) {
        return NextResponse.json(
          { error: "Cannot enable without legal review confirmation." },
          { status: 400 }
        );
      }

      const updated = await prisma.luckyDraw.update({
        where: { id: existing.id },
        data: { isEnabled: Boolean(parsed.data.isEnabled) },
      });

      await logAudit({
        actorId: admin.id,
        action: updated.isEnabled ? "LUCKY_DRAW_ENABLED" : "LUCKY_DRAW_DISABLED",
        entityType: "LuckyDraw",
        entityId: updated.id,
        ipAddress: getClientIp(request),
      });
      return NextResponse.json({ ok: true, draw: updated });
    }

    if (parsed.data.action === "MARK_WINNER" && parsed.data.ticketId) {
      const ticket = await prisma.luckyDrawTicket.update({
        where: { id: parsed.data.ticketId },
        data: { isWinner: true },
      });
      await logAudit({
        actorId: admin.id,
        action: "LUCKY_DRAW_WINNER_MARKED",
        entityType: "LuckyDrawTicket",
        entityId: ticket.id,
        metadata: { ticketNumber: ticket.ticketNumber },
        ipAddress: getClientIp(request),
      });
      return NextResponse.json({ ok: true, ticket });
    }

    if (parsed.data.action === "PICK_RANDOM_WINNER" && parsed.data.drawId) {
      const eligible = await prisma.luckyDrawTicket.findMany({
        where: { luckyDrawId: parsed.data.drawId, isWinner: false },
      });
      if (eligible.length === 0) {
        return NextResponse.json({ error: "No eligible tickets found" }, { status: 404 });
      }
      const winnerIndex = crypto.randomInt(0, eligible.length);
      const chosen = eligible[winnerIndex];
      const updated = await prisma.luckyDrawTicket.update({
        where: { id: chosen.id },
        data: { isWinner: true },
      });

      await logAudit({
        actorId: admin.id,
        action: "LUCKY_DRAW_RANDOM_WINNER_PICKED",
        entityType: "LuckyDrawTicket",
        entityId: updated.id,
        metadata: { ticketNumber: updated.ticketNumber, holderName: updated.holderName },
        ipAddress: getClientIp(request),
      });
      return NextResponse.json({ ok: true, ticket: updated });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update lucky draw" }, { status: 500 });
  }
}
