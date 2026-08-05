export interface Pothole {
  id: string;
  latitude: number;
  longitude: number;
  confidenceScore: number;
  imageUrl?: string | null;
  cloudinaryId?: string | null;
  timestamp: string;
  createdAt: string;
  source?: string | null;
}

export interface PotholeUploadPayload {
  latitude: number;
  longitude: number;
  confidence_score: number;
  image_url?: string;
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
