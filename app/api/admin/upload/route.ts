import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const uploadSchema = z.object({
  fileName: z.string().trim().min(1).max(160),
  folder: z.enum(["projects", "events", "gallery", "reports", "academy"]).default("gallery"),
});

/**
 * Generates a short-lived signed upload URL in Supabase Storage for authorized admins.
 * Keeps SUPABASE_SERVICE_ROLE_KEY strictly on the server.
 */
export async function POST(request: NextRequest) {
  try {
    await requireRole([UserRole.ADMIN], request);
    const body = await request.json();
    const parsed = uploadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid upload request" }, { status: 400 });
    }

    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "aykon-media";
    const safeName = parsed.data.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const objectPath = `${parsed.data.folder}/${Date.now()}-${safeName}`;

    const adminClient = createAdminSupabaseClient();
    const { data, error } = await adminClient.storage
      .from(bucket)
      .createSignedUploadUrl(objectPath);

    if (error || !data) {
      return NextResponse.json({ error: error?.message || "Upload URL failed" }, { status: 500 });
    }

    const { data: publicUrlData } = adminClient.storage.from(bucket).getPublicUrl(objectPath);

    return NextResponse.json({
      signedUrl: data.signedUrl,
      token: data.token,
      path: objectPath,
      publicUrl: publicUrlData.publicUrl,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
