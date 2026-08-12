export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  confidence: number;
  class_name: string;
}

export interface Pothole {
  id: string;
  latitude: number;
  longitude: number;
  confidenceScore: number;
  imageUrl?: string | null;
  cloudinaryId?: string | null;
  boundingBoxes?: BoundingBox[] | null;
  timestamp: string;
  createdAt: string;
  source?: string | null;
}

export interface PotholeUploadPayload {
  latitude: number;
  longitude: number;
  confidence_score: number;
  image_url?: string;
  bounding_boxes?: string;
  timestamp?: string;
  source?: string;
}

export interface PotholeStats {
  total: number;
  todayCount: number;
  avgConfidence: number;
}

export interface PotholeFilters {
  minConfidence: number;
  maxConfidence: number;
  startDate?: string;
  endDate?: string;
}
