import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { checkRateLimit } from "@/lib/auth/rate-limit";

const MAX_RAW_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB raw camera/photo input
const MAX_STORED_BYTES = 5 * 1024 * 1024; // 5 MB stored limit
const ALLOWED_FOLDERS = new Set([
  "trips",
  "maps",
  "blog",
  "reviews",
  "legal",
  "team",
  "gallery",
]);

type SharpInstance = {
  rotate: () => SharpInstance;
  resize: (opts: {
    width: number;
    height: number;
    fit: "inside";
    withoutEnlargement: boolean;
  }) => SharpInstance;
  webp: (opts: { quality: number }) => SharpInstance;
  toBuffer: () => Promise<Buffer>;
};
type SharpFn = (input: Buffer) => SharpInstance;

function loadSharp(): SharpFn | null {
  try {
    const req = createRequire(import.meta.url);
    const mod = req("sharp") as SharpFn | { default?: SharpFn };
    if (typeof mod === "function") return mod;
    if (mod && typeof mod.default === "function") return mod.default;
    return null;
  } catch {
    return null;
  }
}

function detectImageExtension(
  buffer: Buffer,
  mimeType: string
): ".jpg" | ".png" | ".webp" | null {
  const mime = mimeType.toLowerCase();

  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    if (mime && mime !== "image/jpeg" && mime !== "image/jpg") return null;
    return ".jpg";
  }

  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    if (mime && mime !== "image/png") return null;
    return ".png";
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    if (mime && mime !== "image/webp") return null;
    return ".webp";
  }

  return null;
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  const rl = await checkRateLimit(
    `upload:admin:${auth.admin.id}`,
    60,
    15 * 60 * 1000
  );
  if (!rl.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many uploads in a short period. Please wait a few minutes.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }

  try {
    const formData = await request.formData();
    const rawFile = formData.get("file");
    const rawFolder = formData.get("folder");

    const folder =
      typeof rawFolder === "string" && rawFolder.trim() !== ""
        ? rawFolder.trim()
        : "trips";

    if (!ALLOWED_FOLDERS.has(folder)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Invalid upload folder. Allowed: "trips", "maps", "blog", "reviews", "legal", "team", "gallery".',
        },
        { status: 400 }
      );
    }

    if (!(rawFile instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "No image file provided." },
        { status: 400 }
      );
    }

    if (rawFile.size <= 0) {
      return NextResponse.json(
        { ok: false, error: "Uploaded file is empty." },
        { status: 400 }
      );
    }

    if (rawFile.size > MAX_RAW_UPLOAD_BYTES) {
      return NextResponse.json(
        { ok: false, error: "File exceeds maximum upload size of 10 MB." },
        { status: 400 }
      );
    }

    const rawBuffer = Buffer.from(await rawFile.arrayBuffer());
    if (rawBuffer.length <= 0 || rawBuffer.length > MAX_RAW_UPLOAD_BYTES) {
      return NextResponse.json(
        { ok: false, error: "File size is invalid or exceeds 10 MB." },
        { status: 400 }
      );
    }

    const detectedExt = detectImageExtension(rawBuffer, rawFile.type || "");
    if (!detectedExt) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Unsupported or invalid image format. Use a valid JPG, PNG, or WebP file.",
        },
        { status: 400 }
      );
    }

    let finalBuffer: Buffer = rawBuffer;
    let finalExt: ".jpg" | ".png" | ".webp" = detectedExt;

    const sharp = loadSharp();
    if (sharp) {
      try {
        const compressed = await sharp(rawBuffer)
          .rotate()
          .resize({
            width: 2048,
            height: 2048,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 84 })
          .toBuffer();

        if (
          compressed.length > 0 &&
          (compressed.length < rawBuffer.length ||
            rawBuffer.length > MAX_STORED_BYTES)
        ) {
          finalBuffer = compressed;
          finalExt = ".webp";
        }
      } catch {
        // Fallback cleanly to validated rawBuffer if optimization fails
      }
    }

    if (finalBuffer.length > MAX_STORED_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Compressed image still exceeds 5 MB limit." },
        { status: 400 }
      );
    }

    const filename = `${crypto.randomUUID()}${finalExt}`;
    const targetDir = path.join(process.cwd(), "public", "uploads", folder);
    await mkdir(targetDir, { recursive: true });
    await writeFile(path.join(targetDir, filename), finalBuffer);

    return NextResponse.json(
      {
        ok: true,
        url: `/api/uploads/${folder}/${filename}`,
        filename,
        size: finalBuffer.length,
        compressed: finalBuffer !== rawBuffer,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/upload error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to upload image right now." },
      { status: 500 }
    );
  }
}
