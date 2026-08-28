# Inna Connect Backend

Dokumentasi ini menjelaskan struktur direktori dan bagian-bagian utama dari aplikasi backend ini. Aplikasi ini dibangun menggunakan Node.js, Express, TypeScript, dan Prisma ORM.

## Struktur Direktori

Berikut adalah penjelasan mengenai setiap folder dan file penting yang ada di dalam proyek backend ini:

### 📁 Root Directory
- **`src/`** : Folder utama (Source) yang berisi seluruh kode logika aplikasi backend (TypeScript).
- **`prisma/`** : Folder ini digunakan oleh Prisma ORM. Berisi `schema.prisma` (definisi skema database dan model data), folder `migrations/` (riwayat perubahan skema database), dan `seed.ts` (data awal untuk mengisi database).
- **`dist/`** : Folder hasil *build* atau kompilasi dari TypeScript ke JavaScript. File di dalam folder ini yang akan dijalankan pada tahap produksi (production).
- **`uploads/`** : Folder ini digunakan untuk menyimpan file (seperti gambar atau dokumen) yang diunggah oleh pengguna ke dalam sistem.
- **`node_modules/`** : Berisi semua paket dependensi pihak ketiga yang diinstal melalui Node Package Manager (NPM). Folder ini otomatis dibuat saat menjalankan `npm install`.
- **`.env`** : File ini menyimpan variabel lingkungan (*environment variables*) yang rahasia, seperti kredensial database (URL), secret key JWT, atau port server. File ini diabaikan oleh git (`.gitignore`) demi keamanan.
- **`package.json`** & **`package-lock.json`** : File konfigurasi NPM yang berisi daftar *dependencies* (library yang digunakan), *scripts* (untuk menjalankan aplikasi/build/dev), dan metadata proyek.
- **`tsconfig.json`** : File konfigurasi untuk *compiler* TypeScript. Berfungsi untuk mengatur aturan penulisan dan hasil kompilasi kode TypeScript ke JavaScript.

### 📁 Struktur Folder `src/` (Source Code Utama)
Di dalam folder `src/`, kode diorganisir agar modular dan mudah dikelola (biasanya mengikuti pola MVC atau *layered architecture*):
- **`config/`** : Berisi pengaturan global aplikasi atau konfigurasi pihak ketiga (misalnya konfigurasi JWT, Cloud Storage, dan lainnya).
- **`controllers/`** : Merupakan otak dari rute. Bertugas menerima *request* dari *client*, menjalankan logika yang sesuai (seperti mengambil data, membuat entri baru), dan mengirimkan *response* kembali.
- **`routes/`** : Tempat mendefinisikan URL/endpoint API. File di dalam folder ini akan memetakan *path* (contoh: `POST /login`) ke fungsi yang ada di dalam `controllers`.
- **`middleware/`** : Berisi fungsi perantara yang dieksekusi antara *request* dan *controller*. Digunakan untuk autentikasi (cek token), otorisasi hak akses (*roles*), validasi input, atau *error handling*.
- **`services/`** : Berisi *business logic* (logika bisnis) yang terpisah dari *controller*. Digunakan untuk menjaga *controller* tetap bersih dan memudahkan pengujian ulang (*reusability*) kode logika.
- **`app.ts`** / **`server.ts`** : Merupakan *Entry Point* (titik awal) aplikasi. Di sinilah konfigurasi *framework* Express.js dilakukan, rute utama (*routes*) dihubungkan, dan *server* backend dijalankan (melakukan "listen" ke port tertentu).
