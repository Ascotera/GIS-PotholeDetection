import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const minConfidence = parseFloat(searchParams.get("minConfidence") ?? "0");
    const maxConfidence = parseFloat(searchParams.get("maxConfidence") ?? "1");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    let query = `
      SELECT id, latitude, longitude, confidence_score, image_url, bounding_boxes, timestamp, source, created_at
      FROM potholes
      WHERE confidence_score >= $1 AND confidence_score <= $2
    `;
    const params: (string | number | Date)[] = [minConfidence, maxConfidence];

    if (startDate) {
      params.push(new Date(startDate));
      query += ` AND timestamp >= $${params.length}`;
    }
    if (endDate) {
      params.push(new Date(endDate));
      query += ` AND timestamp <= $${params.length}`;
    }

    query += ` ORDER BY timestamp DESC`;

    const potholes = await prisma.$queryRawUnsafe<
      {
        id: string;
        latitude: number;
        longitude: number;
        confidence_score: number;
        image_url: string | null;
        bounding_boxes: unknown;
        timestamp: Date;
        source: string | null;
        created_at: Date;
      }[]
    >(query, ...params);

    const statsResult = await prisma.$queryRawUnsafe<
      {
        total: bigint;
        today_count: bigint;
        avg_confidence: number;
      }[]
    >(`
      SELECT
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE timestamp::date = CURRENT_DATE) as today_count,
        COALESCE(AVG(confidence_score), 0) as avg_confidence
      FROM potholes
    `);

    const stats = {
      total: Number(statsResult[0]?.total ?? 0),
      todayCount: Number(statsResult[0]?.today_count ?? 0),
      avgConfidence: Number(statsResult[0]?.avg_confidence ?? 0),
    };

    return NextResponse.json({
      success: true,
      data: potholes.map((p) => ({
        id: p.id,
        latitude: p.latitude,
        longitude: p.longitude,
        confidenceScore: p.confidence_score,
        imageUrl: p.image_url,
        boundingBoxes: p.bounding_boxes,
        timestamp: p.timestamp.toISOString(),
        source: p.source,
        createdAt: p.created_at.toISOString(),
      })),
      stats,
    });
  } catch (error) {
    console.error("Fetch error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan server internal.",
        data: [],
        stats: { total: 0, todayCount: 0, avgConfidence: 0 },
      },
      { status: 500 }
    );
  }
}
