import crypto from "crypto";
import https from "https";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export function validateImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  const isWebp =
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP";

  if (mimeType === "image/jpeg" || mimeType === "image/jpg") return isJpeg;
  if (mimeType === "image/png") return isPng;
  if (mimeType === "image/webp") return isWebp;
  return false;
}

export function isCloudinaryConfigured(): boolean {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  return Boolean(
    cloudName &&
      apiKey &&
      apiSecret &&
      !cloudName.includes("your-") &&
      !apiKey.includes("your-") &&
      !apiSecret.includes("your-")
  );
}

function postMultipartIpv4(
  urlString: string,
  fields: Record<string, string>,
  file: { name: string; type: string; buffer: Buffer }
): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const boundary = `----AykonForm${crypto.randomBytes(12).toString("hex")}`;
    const chunks: Buffer[] = [];

    for (const [key, value] of Object.entries(fields)) {
      chunks.push(
        Buffer.from(
          `--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${value}\r\n`,
          "utf8"
        )
      );
    }

    chunks.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${file.name}"\r\nContent-Type: ${file.type}\r\n\r\n`,
        "utf8"
      )
    );
    chunks.push(file.buffer);
    chunks.push(Buffer.from(`\r\n--${boundary}--\r\n`, "utf8"));

    const payload = Buffer.concat(chunks);
    const parsedUrl = new URL(urlString);

    const req = https.request(
      {
        hostname: parsedUrl.hostname,
        port: 443,
        path: parsedUrl.pathname + parsedUrl.search,
        method: "POST",
        family: 4,
        timeout: 20000,
        headers: {
          "Content-Type": `multipart/form-data; boundary=${boundary}`,
          "Content-Length": payload.length,
        },
      },
      (res) => {
        const resChunks: Buffer[] = [];
        res.on("data", (d: Buffer) => resChunks.push(d));
        res.on("end", () => {
          resolve({
            status: res.statusCode ?? 500,
            body: Buffer.concat(resChunks).toString("utf8"),
          });
        });
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error("Cloudinary upload timed out"));
    });
    req.on("error", reject);
    req.write(payload);
    req.end();
  });
}

async function uploadToSupabaseStorageFallback(
  fileBuffer: Buffer,
  fileName: string,
  contentType: string,
  folder: string
): Promise<string> {
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "aykon-media";
  const supabase = createAdminSupabaseClient();

  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = buckets?.some((b) => b.name === bucket);
  if (!exists) {
    await supabase.storage.createBucket(bucket, { public: true });
  }

  const ext = fileName.split(".").pop()?.toLowerCase() || "jpg";
  const objectPath = `${folder}/${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;

  const { error: uploadErr } = await supabase.storage
    .from(bucket)
    .upload(objectPath, fileBuffer, { contentType, upsert: false });

  if (uploadErr) {
    throw new Error(uploadErr.message);
  }

  const { data: pub } = supabase.storage.from(bucket).getPublicUrl(objectPath);
  return pub.publicUrl;
}

let cloudinaryDisabledReason: string | null = null;

export async function uploadImageToCloudinary(
  file: File,
  folder = "aykon/profiles"
): Promise<string> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const fileBuffer = Buffer.from(await file.arrayBuffer());

  if (
    !cloudinaryDisabledReason &&
    cloudName &&
    cloudName.toLowerCase() !== "root" &&
    apiKey &&
    apiSecret
  ) {
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto.createHash("sha1").update(signaturePayload).digest("hex");

      const { status, body } = await postMultipartIpv4(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          api_key: apiKey,
          timestamp: String(timestamp),
          folder,
          signature,
        },
        {
          name: file.name || "upload.jpg",
          type: file.type || "image/jpeg",
          buffer: fileBuffer,
        }
      );

      const data = JSON.parse(body) as {
        secure_url?: string;
        error?: { message?: string };
      };

      if (status >= 200 && status < 300 && data.secure_url) {
        return data.secure_url;
      }
      throw new Error(data.error?.message || `Cloudinary returned HTTP ${status}`);
    } catch (cloudErr) {
      const msg = cloudErr instanceof Error ? cloudErr.message : String(cloudErr);
      if (msg.toLowerCase().includes("invalid cloud_name")) {
        cloudinaryDisabledReason = msg;
      }
      console.warn("Cloudinary upload failed, falling back to Supabase Storage:", cloudErr);
    }
  }

  return uploadToSupabaseStorageFallback(
    fileBuffer,
    file.name || "upload.jpg",
    file.type || "image/jpeg",
    folder
  );
}
