import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key:    process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

const DEDUP_RADIUS_METERS = 2;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    // ── Parse fields ──────────────────────────
    const latitude        = parseFloat(formData.get("latitude") as string);
    const longitude       = parseFloat(formData.get("longitude") as string);
    const confidence_score = parseFloat(formData.get("confidence_score") as string);
    const timestamp       = formData.get("timestamp") as string | null;
    const source          = (formData.get("source") as string) ?? "edge-device";
    const boundingBoxesStr = formData.get("bounding_boxes") as string | null;
    const imageFile       = formData.get("image") as File | null;

    // Parse bounding boxes (JSON string → validated array)
    let boundingBoxes: object[] | null = null;
    if (boundingBoxesStr) {
      try {
        const parsed = JSON.parse(boundingBoxesStr);
        if (Array.isArray(parsed)) {
          boundingBoxes = parsed.map((box: Record<string, unknown>) => ({
            x1: Number(box.x1),
            y1: Number(box.y1),
            x2: Number(box.x2),
            y2: Number(box.y2),
            confidence: Number(box.confidence),
            class_name: String(box.class_name ?? "pothole"),
          }));
        }
      } catch {
        // Invalid JSON — skip bounding boxes
        boundingBoxes = null;
      }
    }

    // ── Validasi ──────────────────────────────
    if (isNaN(latitude) || isNaN(longitude) || isNaN(confidence_score)) {
      return NextResponse.json(
        { success: false, message: "latitude, longitude, confidence_score wajib diisi." },
        { status: 400 }
      );
    }

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return NextResponse.json(
        { success: false, message: "Koordinat tidak valid." },
        { status: 400 }
      );
    }

    if (confidence_score < 0 || confidence_score > 1) {
      return NextResponse.json(
        { success: false, message: "confidence_score harus antara 0 dan 1." },
        { status: 400 }
      );
    }

    // ── Upload gambar ke Cloudinary (di luar transaction) ──
    let imageUrl: string | null = null;
    let cloudinaryId: string | null = null;

    if (imageFile && imageFile.size > 0) {
      const arrayBuffer = await imageFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const uploadResult = await new Promise<{ secure_url: string; public_id: string }>(
        (resolve, reject) => {
          cloudinary.uploader
            .upload_stream(
              {
                folder:        "pothole-detection",
                resource_type: "image",
                format:        "jpg",
              },
              (error, result) => {
                if (error || !result) return reject(error);
                resolve(result as { secure_url: string; public_id: string });
              }
            )
            .end(buffer);
        }
      );

      imageUrl     = uploadResult.secure_url;
      cloudinaryId = uploadResult.public_id;
    }

    // ── Dedup + Insert dalam SERIALIZABLE TRANSACTION ──
    // Mencegah race condition: 2 request bersamaan lolos duplikat check
    const pothole = await prisma.$transaction(
      async (tx) => {
        // 1. Cek duplikat (dalam transaction, row di-lock)
        const duplicateCheck = await tx.$queryRawUnsafe<{ count: bigint }[]>(
          `
          SELECT COUNT(*) as count
          FROM potholes
          WHERE ST_DWithin(
            location::geography,
            ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
            $3
          )
          `,
          longitude,
          latitude,
          DEDUP_RADIUS_METERS
        );

        if (Number(duplicateCheck[0]?.count ?? 0) > 0) {
          // Return null untuk menandakan duplikat
          return null;
        }

        // 2. Insert jika tidak ada duplikat
        const result = await tx.$queryRawUnsafe<unknown[]>(
          `
          INSERT INTO potholes
            (id, latitude, longitude, confidence_score, image_url, cloudinary_id,
             bounding_boxes, timestamp, source, location, created_at, updated_at)
          VALUES
            (gen_random_uuid(), $1, $2, $3, $4, $5, $6::jsonb, $7, $8,
             ST_SetSRID(ST_MakePoint($2, $1), 4326), NOW(), NOW())
          RETURNING id, latitude, longitude, confidence_score,
                    image_url, bounding_boxes, timestamp, source, created_at
          `,
          latitude,
          longitude,
          confidence_score,
          imageUrl,
          cloudinaryId,
          boundingBoxes ? JSON.stringify(boundingBoxes) : null,
          timestamp ? new Date(timestamp) : new Date(),
          source
        );

        return result[0];
      },
      {
        isolationLevel: "Serializable",  // Cegah race condition
        timeout: 3000,                  // 3 detik timeout
      }
    );

    // Handle hasil transaction
    if (pothole === null) {
      // Duplikat terdeteksi dalam transaction
      return NextResponse.json(
        {
          success:   false,
          duplicate: true,
          message:   `Titik duplikat dalam radius ${DEDUP_RADIUS_METERS}m. Data dilewati.`,
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Data pothole berhasil disimpan.", data: pothole },
      { status: 201 }
    );

  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server internal." },
      { status: 500 }
    );
  }
}
