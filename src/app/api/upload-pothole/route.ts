import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const uploadSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  confidence_score: z.number().min(0).max(1),
  image_url: z.string().url().optional(),
  timestamp: z.string().datetime().optional(),
  source: z.string().optional(),
});

const DEDUP_RADIUS_METERS = 2;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = uploadSchema.parse(body);

    // Spatial deduplication using raw SQL (PostGIS ST_DWithin)
    const duplicateCheck = await prisma.$queryRawUnsafe<{ count: bigint }[]>(
      `
      SELECT COUNT(*) as count
      FROM potholes
      WHERE ST_DWithin(
        location::geography,
        ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
        $3
      )
      `,
      data.longitude,
      data.latitude,
      DEDUP_RADIUS_METERS
    );

    const count = Number(duplicateCheck[0]?.count ?? 0);

    if (count > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Titik duplikat terdeteksi dalam radius ${DEDUP_RADIUS_METERS}m. Data tidak disimpan.`,
          duplicate: true,
        },
        { status: 409 }
      );
    }

    // Insert new pothole
    const pothole = await prisma.$queryRawUnsafe<unknown[]>(
      `
      INSERT INTO potholes (id, latitude, longitude, confidence_score, image_url, timestamp, source, location, created_at, updated_at)
      VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, ST_SetSRID(ST_MakePoint($1, $2), 4326), NOW(), NOW())
      RETURNING id, latitude, longitude, confidence_score, image_url, timestamp, source, created_at
      `,
      data.latitude,
      data.longitude,
      data.confidence_score,
      data.image_url ?? null,
      data.timestamp ? new Date(data.timestamp) : new Date(),
      data.source ?? "edge-device"
    );

    return NextResponse.json(
      {
        success: true,
        message: "Data pothole berhasil disimpan.",
        data: pothole[0],
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Validasi data gagal.",
          errors: error.errors,
        },
        { status: 400 }
      );
    }

    console.error("Upload error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan server internal.",
      },
      { status: 500 }
    );
  }
}
