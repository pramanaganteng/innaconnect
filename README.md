# INNA Connect

**Internal Event Distribution Management System** untuk mengelola dan mendistribusikan *Function Sheet* event hotel secara digital.

Aplikasi ini dirancang khusus untuk mempermudah alur komunikasi antar departemen di Inna Sindhu Beach Hotel. Dengan sistem ini, distribusi *Function Sheet* (dokumen detail acara) yang sebelumnya manual/kertas menjadi sepenuhnya digital, transparan, dan mudah dilacak status konfirmasinya oleh setiap departemen yang bertugas.

---

## ✨ Fitur Utama

- **Authentication & Authorization**: Akses login aman dengan pembagian peran (Role-based access).
- **Dashboard Interaktif**: Menampilkan statistik event harian, mingguan, dan aktivitas terbaru.
- **Upload Function Sheet**: Fitur untuk mengunggah dokumen *Function Sheet* dalam format PDF beserta metadata detail acara (Nama Client, Tanggal, Venue).
- **Distribution & Confirmation Checklist** (Perencanaan): Memantau departemen mana saja yang sudah membaca dan mengonfirmasi tugas mereka terkait sebuah event.
- **Digital Archive**: Penyimpanan digital yang rapi, memudahkan pencarian (search) dan penyaringan (filter) event berdasarkan tipe, tanggal, atau status.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React (Icons).
- **Backend:** Node.js, Express, TypeScript, Bcrypt (Password Hashing).
- **Database:** PostgreSQL, Prisma ORM.

---

## 🔄 Alur Kerja Aplikasi (Workflow)

1. **Admin / Sales Marketing** mengunggah file PDF *Function Sheet* baru melalui halaman `Upload`.
2. Sistem akan menyebarkan notifikasi/data ke seluruh **Departemen** terkait.
3. Setiap kepala departemen (contoh: F&B, Engineering, Housekeeping) login dan melihat detail acara.
4. Mereka melakukan **Konfirmasi** (Acknowledge) pada sistem bahwa departemen mereka telah siap.
5. Admin dapat melihat secara real-time departemen mana yang berstatus *Pending*, *Action Required*, atau *Confirmed*.

---

## 👥 Struktur Organisasi (Departemen)
Sistem ini terintegrasi dengan departemen-departemen kunci di hotel:
- Front Office
- Accounting
- Engineering
- Housekeeping
- Security
- Kitchen
- FB Service
- Sales & Marketing
- Human Resource
- Purchasing
- IT

---

## 📁 Struktur Direktori & Penjelasan File

Project ini dibagi menjadi dua bagian utama: `frontend` (tampilan antarmuka) dan `backend` (server & database). 

### 🌐 Frontend (`/frontend`)
Berisi antarmuka pengguna (UI) yang berinteraksi langsung dengan *user*.

*   **`package.json`**: Daftar library/package dan script untuk menjalankan frontend.
*   **`vite.config.ts`**: Konfigurasi *bundler* Vite untuk menjalankan dan mem-build project agar cepat.
*   **`index.html`**: Halaman kerangka utama (menyertakan Google Fonts `Outfit`).
*   **`.env`**: File konfigurasi variabel (seperti `VITE_API_URL`).
*   **`src/`** (Folder Utama):
    *   **`App.tsx`**: Komponen pengatur *Routing* (jalan/rute navigasi halaman, menggunakan React Router).
    *   **`index.css`**: File CSS utama tempat inisialisasi Tailwind CSS v4 dan variabel warna tema.
    *   **`components/`**: Komponen UI yang dipakai berulang (re-usable), seperti `Layout.tsx` (Sidebar/Topbar) dan `PrivateRoute.tsx` (penjaga rute).
    *   **`pages/`**: Komponen halaman-halaman utuh seperti `LoginPage.tsx`, `DashboardPage.tsx`, `SheetsPage.tsx`, dll.
    *   **`services/`**: Berisi fungsi-fungsi HTTP Request ke Backend (seperti `auth.service.ts`).
    *   **`lib/api.ts`**: Konfigurasi `Axios` agar setiap request ke backend otomatis disisipi Token autentikasi (JWT).
    *   **`context/AuthContext.tsx`**: Penyimpan State global (ingatan aplikasi) untuk menyimpan data *User* yang sedang login.

### ⚙️ Backend (`/backend`)
Berisi otak server, pengatur keamanan, pemroses data, dan pengelola database.

*   **`package.json`**: Daftar library backend dan script menjalankannya.
*   **`.env`**: File SANGAT RAHASIA berisi koneksi database (`DATABASE_URL`) dan kunci JWT (`JWT_SECRET`).
*   **`src/`** (Folder Utama):
    *   **`server.ts`**: Tombol "ON" untuk menyalakan server backend (berjalan di port 3000).
    *   **`app.ts`**: Konfigurasi inti server Express (mengatur CORS dan mendaftarkan rute utama).
    *   **`routes/`**: Menentukan jalur-jalur URL API yang bisa diakses (contoh: `/api/sheets`).
    *   **`controllers/`**: Manajer lalu lintas request (Menerima input -> menyuruh services -> merespon ke frontend).
    *   **`services/`**: Otak logika bisnis (Proses enkripsi password, komunikasi dengan database).
    *   **`middleware/auth.middleware.ts`**: Pos pemeriksaan keamanan. Mengecek keaslian Token login (JWT) sebelum request diproses.
    *   **`prisma/`**: Folder manajemen database (Prisma ORM).
        *   `schema.prisma`: **Buku cetak biru database**. Menentukan tabel apa saja yang ada (User, Department, FunctionSheet).
        *   `seed.ts`: Script otomatis untuk mengisi data awal (seperti data Admin pertama dan daftar Departemen).

---

## 🚀 Cara Menjalankan Project (Local Development)

### Persiapan Awal
Pastikan Anda sudah menginstal:
- [Node.js](https://nodejs.org/) (Versi LTS)
- [PostgreSQL](https://www.postgresql.org/) (Pastikan service database berjalan)

### 1. Setup Backend
Buka terminal dan jalankan urutan perintah berikut:

```bash
cd backend

# Install dependencies
npm install

# Buat file .env baru (jika belum ada), copy dari .env.example jika tersedia.
# Pastikan DATABASE_URL mengarah ke postgresql lokal Anda.
# Contoh: DATABASE_URL="postgresql://postgres:password@localhost:5432/innaconnect?schema=public"

# Generate Prisma Client & Terapkan skema ke database
npx prisma generate
npx prisma db push

# Isi data awal (Admin & list Departemen)
npx prisma db seed

# Jalankan server (mode development)
npm run dev
```

> **Akun Default Admin setelah Seed:**
> - Email: `admin@innaconnect.com`
> - Password: `admin123`

### 2. Setup Frontend
Buka **terminal baru** (biarkan terminal backend tetap berjalan), lalu eksekusi:

```bash
cd frontend

# Install dependencies
npm install

# (Opsional) Buat file .env dan isi dengan: 
# VITE_API_URL=http://localhost:3000/api

# Jalankan server frontend
npm run dev
```

Buka browser dan akses **`http://localhost:5173`**. Anda sekarang bisa login menggunakan akun admin default di atas.