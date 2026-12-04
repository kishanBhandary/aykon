import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { AuthError, requireRole } from "@/lib/auth";
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
  validateImageMagicBytes,
} from "@/lib/cloudinary";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/jpg"]);
const ALLOWED_FOLDERS = new Set(["aykon/projects", "aykon/media", "aykon/events", "aykon/profiles"]);
const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    await requireRole([UserRole.ADMIN], request);

    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        {
          error:
            "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.",
        },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const rawFolder = formData.get("folder");
    const folder =
      typeof rawFolder === "string" && ALLOWED_FOLDERS.has(rawFolder)
        ? rawFolder
        : "aykon/media";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please select an image file to upload." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, and WebP images are supported." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Image must be smaller than 10 MB." }, { status: 400 });
    }

    const headerBuf = Buffer.from(await file.slice(0, 16).arrayBuffer());
    if (!validateImageMagicBytes(headerBuf, file.type)) {
      return NextResponse.json(
        { error: "Invalid image file signature. Upload a genuine JPG, PNG, or WebP file." },
        { status: 400 }
      );
    }

    const url = await uploadImageToCloudinary(file, folder);
    return NextResponse.json({ ok: true, url });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Admin Cloudinary upload error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to upload image" },
      { status: 500 }
    );
  }
}
