# Panduan Deployment & Hosting INNA Connect

Dokumen ini berisi penjelasan arsitektur sistem dan panduan teknis komprehensif untuk melakukan deployment (hosting) aplikasi **INNA Connect** ke server production (VPS, Dedicated Server, atau Cloud Hosting) dari awal hingga terkoneksi dengan database.

---

## 1. Arsitektur Sistem & Spesifikasi
Aplikasi ini terbagi menjadi dua layanan utama (Client & Server) dan satu Database:
- **Frontend (Client-side)**: Dibangun dengan **React 19**, **Vite**, dan **Tailwind CSS v4**. Pada tahap produksi, kode ini di-build (dikompilasi) menjadi file statis (HTML, CSS, JS murni).
- **Backend (Server-side)**: Berbasis **Node.js** dan **Express**. Bertugas menyediakan REST API untuk Frontend, memproses logika bisnis, dan mengatur keamanan (Autentikasi JWT).
- **Database**: Menggunakan **PostgreSQL** yang dikelola melalui **Prisma ORM** (Object-Relational Mapping).

### Persyaratan Minimum Server (VPS/Cloud)
Untuk menjalankan aplikasi ini secara mandiri di production, Anda memerlukan server dengan spesifikasi minimum:
- **OS**: Ubuntu 20.04/22.04 LTS (disarankan) atau distribusi Linux lainnya.
- **RAM**: Minimal 2GB (direkomendasikan 4GB+).
- **Software Tambahan**:
  - **Node.js**: v18.x atau v20.x (versi LTS).
  - **PostgreSQL**: Versi 13 atau lebih baru.
  - **Web Server**: Nginx (digunakan untuk melayani file statis frontend dan *Reverse Proxy* untuk backend).
  - **Process Manager**: PM2 (untuk menjaga backend Node.js tetap berjalan tanpa henti).

---

## 2. Persiapan Database (PostgreSQL)
Backend aplikasi menggunakan PostgreSQL sebagai media penyimpanan utama. Anda harus menyiapkan database sebelum backend dapat berjalan.

1. **Masuk ke terminal PostgreSQL:**
   ```bash
   sudo -i -u postgres
   psql
   ```

2. **Buat Database dan User baru:**
   Jalankan perintah SQL berikut untuk membuat database `inna_connect` beserta hak aksesnya.
   ```sql
   CREATE DATABASE inna_connect;
   CREATE USER admin_inna WITH ENCRYPTED PASSWORD 'password_kuat_anda';
   GRANT ALL PRIVILEGES ON DATABASE inna_connect TO admin_inna;
   \q
   exit
   ```

3. **Catat Connection String:**
   Dari data di atas, URL koneksi database yang akan kita pakai di tahap selanjutnya adalah:
   `postgresql://admin_inna:password_kuat_anda@localhost:5432/inna_connect?schema=public`

---

## 3. Deployment Backend (API Server)
Backend harus dideploy terlebih dahulu agar Database memiliki tabel (schema) dan API siap menerima request dari Frontend.

1. **Pindahkan Source Code ke Server**
   Misalnya Anda meletakkan folder project di `/var/www/inna-connect`.

2. **Install Dependencies**
   Masuk ke folder backend dan install library yang dibutuhkan.
   ```bash
   cd /var/www/inna-connect/backend
   npm install
   ```

3. **Konfigurasi Environment Variable (`.env`)**
   Buat file `.env` di dalam folder `backend`:
   ```bash
   nano .env
   ```
   Isi dengan URL Database dan Kunci Rahasia:
   ```env
   # Ganti dengan connection string dari langkah 2
   DATABASE_URL="postgresql://admin_inna:password_kuat_anda@localhost:5432/inna_connect?schema=public"
   
   # JWT Secret digunakan untuk token login. Isi dengan string acak yang rumit.
   JWT_SECRET="KUNCI_RAHASIA_YANG_SANGAT_PANJANG_DAN_AMAN_UNTUK_INNA_CONNECT_2026"
   
   # Port default untuk backend
   PORT=3000
   ```

4. **Sinkronisasi Schema Database & Seeding Data**
   Terapkan struktur tabel ke PostgreSQL dan isi data default (Akun Admin Pertama & Daftar Departemen).
   ```bash
   npx prisma generate
   # Jika pertama kali dan ingin push schema langsung:
   npx prisma db push
   
   # Isi data awal (WAJIB dijalankan agar admin & departemen tersedia)
   npm run seed
   ```

5. **Build & Jalankan Backend di Production**
   Karena backend menggunakan TypeScript, kita harus melakukan *build* ke JavaScript terlebih dahulu.
   ```bash
   npm run build
   ```
   *Perintah ini akan membuat folder `dist/`.*

6. **Gunakan PM2 agar Backend Tetap Hidup (Keep-Alive)**
   ```bash
   # Install PM2 secara global
   npm install -g pm2
   
   # Jalankan server dari folder dist
   pm2 start dist/server.js --name "inna-backend"
   
   # Simpan konfigurasi agar berjalan otomatis saat server restart
   pm2 save
   pm2 startup
   ```

---

## 4. Deployment Frontend (Web Client)
Frontend berisi antarmuka pengguna yang akan diakses melalui web browser.

1. **Masuk ke Folder Frontend**
   ```bash
   cd /var/www/inna-connect/frontend
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variable (`.env`)**
   Berbeda dengan backend, frontend butuh tahu di mana alamat API backend berada.
   Buat file `.env` di dalam folder `frontend`:
   ```bash
   nano .env
   ```
   Isi konfigurasi berikut. Ganti dengan domain publik atau IP server Anda.
   ```env
   # Jika menggunakan nama domain:
   VITE_API_URL=https://domainanda.com/api
   
   # Atau jika hanya menggunakan IP Server (contoh 192.168.1.100):
   # VITE_API_URL=http://192.168.1.100/api
   ```

4. **Build Frontend (Kompilasi)**
   ```bash
   npm run build
   ```
   *Tunggu hingga selesai. Perintah ini akan menghasilkan sebuah folder `dist/` di dalam folder frontend. File-file inilah yang akan dipublikasikan ke internet.*

---

## 5. Konfigurasi Web Server Publik (Nginx)
Nginx bertugas sebagai gerbang utama lalu lintas aplikasi Anda. Nginx akan memisahkan request: jika user mengakses `/` (halaman utama), tampilkan Frontend. Jika user mengakses `/api/`, teruskan ke Backend PM2.

1. **Install Nginx**
   ```bash
   sudo apt update
   sudo apt install nginx
   ```

2. **Buat File Konfigurasi Virtual Host**
   ```bash
   sudo nano /etc/nginx/sites-available/inna-connect
   ```

3. **Isi dengan Konfigurasi Berikut (Sesuaikan Domain/IP)**
   ```nginx
   server {
       listen 80;
       server_name domainanda.com IP_SERVER_ANDA; # Sesuaikan dengan milik Anda

       # 1. Melayani Aplikasi Frontend (React Static Files)
       location / {
           # Arahkan root ke folder dist frontend yang sudah di-build tadi
           root /var/www/inna-connect/frontend/dist;
           index index.html;
           
           # Konfigurasi fallback SPA (Single Page Application) wajib untuk React Router
           try_files $uri $uri/ /index.html; 
       }

       # 2. Meneruskan Request API ke Backend (Reverse Proxy)
       location /api/ {
           # Meneruskan ke port 3000 tempat PM2 menjalankan backend
           proxy_pass http://localhost:3000;
           
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

4. **Aktifkan Konfigurasi & Restart Nginx**
   ```bash
   # Buat symlink untuk mengaktifkan
   sudo ln -s /etc/nginx/sites-available/inna-connect /etc/nginx/sites-enabled/
   
   # Cek apakah konfigurasi Nginx valid (tidak ada typo)
   sudo nginx -t
   
   # Restart Nginx
   sudo systemctl restart nginx
   ```

## 6. (Opsional tapi Sangat Disarankan) Mengaktifkan HTTPS/SSL
Jika Anda menggunakan Domain, segera amankan aplikasi menggunakan sertifikat SSL (Gratis dari Let's Encrypt).
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d domainanda.com
```

---

## 🏁 Ringkasan & Ceklis Cepat (Cheat Sheet)

Jika sewaktu-waktu Anda melakukan perubahan kode (*update*), inilah perintah singkat yang harus Anda jalankan di server:

**Update Backend:**
```bash
cd /var/www/inna-connect/backend
git pull # (opsional jika dari git)
npm install
npm run build
pm2 restart inna-backend
```

**Update Frontend:**
```bash
cd /var/www/inna-connect/frontend
git pull # (opsional jika dari git)
npm install
npm run build
# (Tidak perlu restart Nginx, karena file statis langsung terganti)
```
