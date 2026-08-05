# Product Requirements Document (PRD)
## Sistem Web-GIS Pemetaan Jalan Berlubang (Studi Kasus: Kecamatan Genuk)

---

### 1. Informasi Dokumen
* **Nama Produk:** Dasbor Web-GIS Deteksi Jalan Berlubang
* **Versi:** 1.0.3
* **Pembuat:** Trianando Mohammad Dahlan Wirayudha
* **Tanggal Pembuatan:** 5 Agustus 2026
* **Konteks Proyek:** Tugas Akhir Teknik Informatika UNISSULA

---

### 2. Ringkasan Eksekutif (Executive Summary)
Produk ini adalah sistem dasbor berbasis web (Web-GIS) yang dirancang untuk memvisualisasikan data kerusakan jalan (lubang/potholes) secara interaktif. Data bersumber dari perangkat *edge* (pengumpul data) di lapangan yang menjalankan deteksi Al (YOLOv11) dan terintegrasi dengan sensor GPS secara *real-time* di jalan raya Kecamatan Genuk. Sistem ini akan di-deploy ke **Vercel** menggunakan arsitektur modern (Next.js/React) yang berfokus pada kecepatan, keandalan, dan antarmuka dengan *taste UI/UX pro max* yang *impeccable*. Web-GIS ini berfungsi sebagai pusat kontrol informasi bagi pengambil kebijakan untuk memantau sebaran titik kerusakan, memvalidasi bukti visual, dan menentukan prioritas perbaikan infrastruktur.

---

### 3. Tujuan dan Sasaran (Goals & Objectives)
* **Tujuan Utama:** Menghadirkan antarmuka visual (peta interaktif) yang *stunning*, mudah digunakan, dan memfasilitasi pemantauan kepadatan serta lokasi presisi jalan berlubang.
* **Sasaran (Objectives):**
  1. Mampu merender ratusan penanda lokasi (marker) pada peta dengan lancar dan minim latensi, didukung oleh optimasi Vercel Edge Network.
  2. Mencegah tampilan marker duplikat pada koordinat yang berdekatan menggunakan fungsi spasial basis data.
  3. Menyediakan informasi detail (foto *capture*, koordinat, waktu, dan *confidence score*) dengan *loading* yang instan.
  4. Menghadirkan pengalaman pengguna (UX) yang *seamless* dan memanjakan mata (UI yang *impeccable*).

---

### 4. Target Pengguna (User Personas)
* **Admin Pusat (Petugas Dinas PU / Manajer Infrastruktur):** Pengguna utama yang mengakses Web-GIS melalui *desktop* atau laptop di kantor untuk menganalisis data, melihat bukti foto, dan merencanakan jadwal perbaikan jalan. Membutuhkan visualisasi data yang *clear* dan interaktif.
* **Petugas Survei Lapangan:** Menggunakan antarmuka Web-GIS melalui perangkat *mobile* untuk verifikasi lokasi secara langsung di lapangan (membutuhkan desain *mobile-responsive* yang *fluid*).

---

### 5. Arsitektur Sistem (Vercel-Optimized)
Sistem dibangun dengan *tech stack* modern yang ramah Vercel (Jamstack architecture) untuk *deployment* yang *effortless* dan *scalable*:
* **Frontend/Framework:** **Next.js (React)** dengan **TypeScript** untuk stabilitas.
* **Styling:** **Tailwind CSS** dipadukan dengan *UI library* modern (seperti Shadcn UI atau Framer Motion) untuk mencapai standar "UI/UX Pro Max".
* **Pustaka Web-GIS:** **Leaflet.js** (diintegrasikan melalui `react-leaflet`).
* **Backend (API Routes):** **Next.js API Routes** (Serverless Functions di Vercel), menggantikan Flask agar seluruh *codebase* menyatu dan mudah di-*deploy*.
* **Database:** **PostgreSQL** dengan ekstensi **PostGIS** (disarankan menggunakan layanan *database serverless* yang kompatibel dengan Vercel, seperti Supabase atau Neon).
* **Media Management:** **Cloudinary** untuk penyimpanan file gambar (*cloud storage*) dan transformasi gambar dinamis.
* **Integrasi IoT/Edge:** *Endpoint* API (Next.js API Route) untuk menerima *payload* JSON (koordinat, *timestamp*, *confidence*, dan URL/file gambar) dari perangkat detektor di lapangan.

---

### 6. Kebutuhan Fungsional (Functional Requirements)

#### Fitur 1: Integrasi API Penerimaan Data (Serverless Function)
* **Deskripsi:** Sistem harus memiliki *endpoint* API (contoh: `POST /api/upload-pothole`) untuk menerima data hasil deteksi lapangan.
* **Kriteria Penerimaan:** 
  * Menerima *payload* JSON (latitude, longitude, timestamp, confidence_score) beserta *file* gambar (akan diteruskan ke Cloudinary) atau URL Cloudinary langsung.
  * Menyimpan URL gambar Cloudinary ke dalam PostgreSQL (Supabase/Neon).
  * Sistem otomatis menolak atau melakukan *update* (Deduplikasi Spasial) jika terdapat data baru masuk pada radius < 2 meter dari titik yang sudah ada (menggunakan *query* `ST_DWithin` PostGIS).

#### Fitur 2: Visualisasi Peta Utama (React Leaflet)
* **Deskripsi:** Halaman utama berupa kanvas peta interaktif menggunakan `react-leaflet`.
* **Kriteria Penerimaan:**
  * Menampilkan *Base Map* dengan *style* yang modern dan bersih (contoh: Mapbox atau *custom style* OpenStreetMap).
  * Secara otomatis memuat data titik lubang dari API (`GET /api/potholes`) dan merendernya sebagai *marker* kustom yang estetis di peta.
  * *Clustering marker*: Mengelompokkan *marker* secara visual jika di-*zoom out* dengan animasi transisi yang mulus.

#### Fitur 3: Detail Informasi (*Beautiful Popup Info*)
* **Deskripsi:** Jendela *popup* bergaya modern (*glassmorphism* atau *minimalist card*) yang muncul saat pengguna mengklik *marker*.
* **Kriteria Penerimaan:**
  * Menampilkan *thumbnail* foto bukti kerusakan jalan menggunakan URL transformasi Cloudinary (teroptimasi *loading*-nya).
  * Menampilkan tipografi yang rapi untuk kordinat (Lat, Lng), *Confidence Score* (dengan *progress bar* atau *badge* warna), dan waktu deteksi.

#### Fitur 4: Filter dan Pencarian Data (*Interactive Sidebar*)
* **Deskripsi:** Panel kontrol interaktif untuk menyaring data.
* **Kriteria Penerimaan:**
  * Komponen filter UI yang modern (seperti *slider* untuk *confidence score*, *date picker* modern untuk rentang waktu).
  * Panel statistik (*Dashboard Cards*) yang menampilkan metrik penting (Total lubang, lubang baru hari ini) dengan animasi *number counter*.

---

### 7. Kebutuhan Non-Fungsional (Non-Functional Requirements)
* **Performa (Performance):** *Deployment* di Vercel harus memanfaatkan Vercel CDN dan *Edge Caching*. Waktu muat awal (*First Contentful Paint*) harus sangat cepat (< 1.5 detik).
* **Skalabilitas Spasial:** *Database* PostGIS harus menggunakan *Spatial Index* (GIST) agar pencarian radius (`ST_DWithin`) berjalan instan.
* **Ketersediaan (Availability):** Web-GIS dapat diakses melalui web *browser* modern dan memanfaatkan fitur otomatis Vercel (CI/CD) untuk *update* tanpa *downtime*.
* **Impeccable UI/UX:** Transisi antar state (*loading*, sukses, *error*) harus dianimasikan dengan halus. Sistem warna, tipografi, dan *spacing* (margin/padding) harus konsisten dan mematuhi prinsip desain modern.

---

### 8. Desain Antarmuka (UI/UX Layout - Pro Max Level)
1. **Header/Navbar:** *Floating navbar* atau desain minimalis terintegrasi dengan peta, menampilkan logo, judul aplikasi, dan status sinkronisasi *real-time*.
2. **Main Canvas:** Peta bersifat *full-screen* atau mendominasi area visual untuk *immersive experience*. Penggunaan tema peta gelap (*dark mode*) atau terang (*light mode*) yang bisa disesuaikan.
3. **Sidebar / Control Panel:** Panel *overlay* bergaya modern (seperti panel pengaturan macOS atau antarmuka aplikasi premium) yang *collapsible*. Dilengkapi efek *blur* (*glassmorphism*) jika menimpa elemen peta.
4. **Micro-interactions:** Setiap tombol *hover*, klik *marker*, dan pemuatan gambar memiliki umpan balik visual yang elegan.

---

### 9. Rencana Pengujian
* **Uji Vercel Deployment:** Memastikan seluruh *API routes* dan komponen *frontend* berjalan mulus di *environment* produksi Vercel.
* **Uji Spasial (Spatial Testing):** Mengirimkan 3 koordinat fiktif yang berdekatan (jarak < 1 meter) melalui API untuk memastikan PostGIS hanya menyimpan/menampilkan 1 titik *marker* (Deduplikasi berhasil).