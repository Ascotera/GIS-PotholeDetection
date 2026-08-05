# GIS Pothole Detection 🗺️

Sistem Web-GIS berbasis **Next.js** untuk memvisualisasikan data kerusakan jalan (lubang/potholes) secara interaktif dan real-time. Data bersumber dari perangkat *edge* di lapangan yang menjalankan deteksi AI (**YOLOv11**) terintegrasi dengan sensor GPS.

> **Tugas Akhir Teknik Informatika — UNISSULA**  
> Studi Kasus: Kecamatan Genuk, Semarang

---

## Demo

![Dashboard Preview](https://res.cloudinary.com/sodu5ysk/image/upload/v1/pothole-detection/preview-placeholder.jpg)

---

## Fitur

- 🗺️ **Peta Interaktif** — Full-screen dark map (CARTO tiles) via React Leaflet
- 📍 **Marker Clustering** — Pengelompokan marker otomatis saat zoom out, pecah saat zoom in
- 🪟 **Popup Detail** — Foto bukti, koordinat, confidence score, timestamp
- 🎛️ **Panel Kontrol** — Filter confidence score & rentang waktu, daftar titik searchable
- 📊 **Stats Bar** — Total titik, deteksi hari ini, rata-rata confidence (animasi counter)
- 🔄 **Deduplikasi Spasial** — PostGIS `ST_DWithin` cegah data duplikat dalam radius 2 meter
- 🤖 **Edge Device Script** — YOLOv11 + GPS capture otomatis, upload ke API secara paralel
- ☁️ **Cloudinary** — Penyimpanan foto via API (bukan dari edge device langsung)
- 🚀 **Vercel Ready** — Deploy dengan satu perintah

---

## Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Framework | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS + Glassmorphism |
| Peta | React Leaflet + CARTO Dark Tiles |
| Database | PostgreSQL + PostGIS (Supabase) |
| ORM | Prisma |
| Media | Cloudinary |
| AI Detection | YOLOv11 (Ultralytics) |
| GPS | pyserial + pynmea2 |
| Deploy | Vercel |

---

## Struktur Project

```
GIS-PotholeDetection/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── potholes/route.ts          # GET — fetch data + stats
│   │   │   └── upload-pothole/route.ts    # POST — terima foto, upload Cloudinary, simpan DB
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                       # Halaman utama
│   ├── components/
│   │   ├── map/
│   │   │   ├── MapCanvas.tsx              # React Leaflet + clustering
│   │   │   └── PotholePopup.tsx           # Popup glassmorphism
│   │   ├── sidebar/
│   │   │   └── Sidebar.tsx                # Panel kontrol collapsible
│   │   └── ui/
│   │       ├── Header.tsx                 # Floating navbar
│   │       └── StatsBar.tsx               # Bottom stats bar
│   ├── lib/
│   │   ├── prisma.ts                      # Prisma client singleton
│   │   └── utils.ts                       # Helper functions
│   └── types/
│       └── pothole.ts                     # TypeScript interfaces
├── prisma/
│   ├── schema.prisma                      # Prisma schema
│   └── migrations/
│       └── 001_add_postgis.sql            # PostGIS setup SQL
├── yolov11/
│   ├── model/
│   │   └── best.pt                        # YOLOv11 trained model
│   ├── detector.py                        # Edge device script
│   ├── requirements.txt
│   └── .env                               # API URL config
├── .env                                   # Environment variables
├── .env.example                           # Template env
└── vercel.json
```

---

## Setup Web Dashboard

### 1. Clone & Install

```bash
git clone https://github.com/username/GIS-PotholeDetection.git
cd GIS-PotholeDetection
npm install
```

### 2. Environment Variables

Salin `.env.example` ke `.env` lalu isi:

```bash
cp .env.example .env
```

```env
# Supabase PostgreSQL (Settings → Database → Connection string → URI)
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"

# Cloudinary (cloudinary.com → Dashboard)
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

### 3. Setup Database

```bash
# Push Prisma schema
npx prisma db push

# Jalankan migrasi PostGIS (via Supabase SQL Editor atau psql)
# Salin isi file: prisma/migrations/001_add_postgis.sql
```

Atau jalankan langsung lewat Prisma:

```bash
npx prisma db execute --file prisma/migrations/001_add_postgis.sql --url $DIRECT_URL
```

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Jalankan Development Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

---

## Deploy ke Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Tambahkan environment variables di **Vercel Dashboard → Settings → Environment Variables** (sama dengan isi `.env`).

---

## Setup Edge Device (YOLOv11)

### 1. Install Dependencies Python

```bash
cd yolov11
pip install -r requirements.txt
```

### 2. Konfigurasi

Edit `yolov11/.env`:

```env
# Saat development
API_URL=http://localhost:3000/api/upload-pothole

# Saat production (ganti dengan URL Vercel)
API_URL=https://your-project.vercel.app/api/upload-pothole
```

Edit konfigurasi di `detector.py` sesuai kebutuhan:

```python
CONFIG = {
    "conf_threshold": 0.45,    # Min confidence untuk trigger capture
    "cooldown_sec":   3.0,     # Jeda minimum antar capture (detik)
    "camera_index":   0,       # Index kamera (0 = default webcam)
    "gps_enabled":    False,   # True jika modul GPS terpasang
    "gps_port":       "COM3",  # Port serial GPS (Windows: COM3, Linux: /dev/ttyUSB0)
    "show_preview":   True,    # Tampilkan preview window
}
```

### 3. Jalankan

```bash
cd yolov11
python detector.py
```

### Cara Kerja (Simultaneously Non-blocking)

```
Main Thread (Detection Loop)
  │
  ├─ YOLO inferensi setiap frame
  ├─ Jika pothole terdeteksi → ambil koordinat GPS
  └─ executor.submit() ──────────────────────────→ langsung lanjut ke frame berikutnya
                                                           │
                                              Worker Thread (paralel)
                                                ├─ Encode frame ke JPEG
                                                ├─ Simpan lokal (opsional)
                                                └─ POST multipart/form-data ke API
                                                           │
                                                  /api/upload-pothole
                                                    ├─ Validasi input
                                                    ├─ Cek duplikat (PostGIS 2m)
                                                    ├─ Upload foto → Cloudinary
                                                    └─ Simpan ke PostgreSQL
```

---

## API Reference

### `POST /api/upload-pothole`

Menerima data deteksi dari edge device.

**Request:** `multipart/form-data`

| Field | Type | Wajib | Keterangan |
|-------|------|-------|-----------|
| `image` | File (JPEG) | ✗ | Foto bukti kerusakan |
| `latitude` | number | ✓ | Koordinat latitude |
| `longitude` | number | ✓ | Koordinat longitude |
| `confidence_score` | number (0–1) | ✓ | Skor kepercayaan model AI |
| `timestamp` | string (ISO 8601) | ✗ | Waktu deteksi |
| `source` | string | ✗ | Identitas perangkat |

**Response 201 — Berhasil:**
```json
{
  "success": true,
  "message": "Data pothole berhasil disimpan.",
  "data": { "id": "...", "latitude": -7.001, "longitude": 110.43, ... }
}
```

**Response 409 — Duplikat:**
```json
{
  "success": false,
  "duplicate": true,
  "message": "Titik duplikat dalam radius 2m. Data dilewati."
}
```

---

### `GET /api/potholes`

Mengambil semua data pothole dengan filter opsional.

**Query Parameters:**

| Parameter | Default | Keterangan |
|-----------|---------|-----------|
| `minConfidence` | `0` | Filter confidence minimum |
| `maxConfidence` | `1` | Filter confidence maksimum |
| `startDate` | — | Filter dari tanggal (ISO 8601) |
| `endDate` | — | Filter sampai tanggal (ISO 8601) |

**Response:**
```json
{
  "success": true,
  "data": [ { "id": "...", "latitude": -7.001, "longitude": 110.43, "confidenceScore": 0.92, ... } ],
  "stats": {
    "total": 42,
    "todayCount": 5,
    "avgConfidence": 0.74
  }
}
```

---

## Catatan Penting

> **Confidence Score ≠ Tingkat Kerusakan**  
> Confidence score hanya mengukur seberapa yakin model AI terhadap deteksinya, bukan seberapa parah kerusakannya. Sudut pengambilan gambar yang sulit bisa menghasilkan confidence rendah meskipun lubangnya cukup kritis. Gunakan confidence sebagai informasi tambahan, bukan sebagai satu-satunya acuan prioritas perbaikan.

---

## Kontributor

**Trianando Mohammad Dahlan Wirayudha**  
Teknik Informatika — UNISSULA  
Tugas Akhir 2026
