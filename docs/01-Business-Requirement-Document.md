# Business Requirement Document (BRD)

## Informasi Proyek

| Item | Detail |
|------|--------|
| Nama Proyek | INNA Connect |
| Klien | Inna Sindhu Beach Hotel |
| Jenis Proyek | Aplikasi Web Internal |
| Versi Dokumen | 1.0 |
| Status | Draft |
| Disusun Oleh | Pramana Yustika |
| Tanggal | 26 Juni 2026 |

---

# 1. Pendahuluan

## 1.1 Latar Belakang

Divisi Marketing di Inna Sindhu Beach Hotel memiliki tanggung jawab untuk menyusun dan mendistribusikan Function Sheet kepada seluruh departemen yang terlibat sebelum suatu acara dilaksanakan.

Saat ini proses distribusi masih dilakukan secara manual. Marketing membuat Function Sheet, mencetak dokumen, mendistribusikannya ke setiap departemen, meminta tanda tangan pada buku distribusi sebagai bukti penerimaan, kemudian menyimpan dokumen tersebut sebagai arsip.

Seiring meningkatnya jumlah penyelenggaraan acara, proses pencarian kembali Function Sheet lama menjadi kurang efisien karena dokumen masih tersimpan dalam arsip fisik maupun file digital yang terpisah. Selain itu, data historis acara belum tersimpan dalam basis data yang terstruktur sehingga belum dapat dimanfaatkan sebagai sumber informasi untuk evaluasi maupun penyusunan strategi pemasaran.

Berdasarkan kondisi tersebut, diperlukan sebuah sistem yang mampu membantu proses dokumentasi digital Function Sheet tanpa mengubah Standar Operasional Prosedur (SOP) yang telah diterapkan di hotel.

---

## 1.2 Identifikasi Permasalahan

Berdasarkan hasil observasi terhadap proses bisnis yang sedang berjalan, diperoleh beberapa permasalahan sebagai berikut.

- Proses pencatatan distribusi Function Sheet masih menggunakan buku tanda tangan secara manual.
- Arsip Function Sheet belum tersimpan dalam satu sistem terpusat.
- Pencarian kembali dokumen Function Sheet membutuhkan waktu karena dilakukan secara manual.
- Data historis acara belum tersimpan dalam basis data yang terstruktur.
- Informasi event yang telah dilaksanakan belum dapat dimanfaatkan sebagai data pendukung dalam proses evaluasi dan penyusunan strategi marketing.

---

## 1.3 Tujuan Bisnis

Pengembangan INNA Connect bertujuan untuk:

- Menyediakan sistem arsip digital Function Sheet.
- Membantu Marketing mendokumentasikan proses distribusi Function Sheet.
- Mempermudah pencarian kembali informasi event.
- Menyediakan data historis event dalam basis data yang terstruktur.
- Mendukung digitalisasi administrasi tanpa mengubah SOP distribusi yang telah berjalan.

---

# 2. Proses Bisnis Saat Ini (Current Business Process)

Alur kerja distribusi Function Sheet yang saat ini berjalan adalah sebagai berikut.

```text
Client melakukan pemesanan acara
        │
        ▼
Marketing membuat Function Sheet
        │
        ▼
Function Sheet dicetak
        │
        ▼
Marketing mendistribusikan hardcopy ke setiap departemen
        │
        ▼
Departemen menerima dan menempel Function Sheet
        │
        ▼
Marketing meminta tanda tangan pada buku distribusi
        │
        ▼
Function Sheet disimpan sebagai arsip
```

---

# 3. Permasalahan Bisnis

### 3.1 Pencatatan Distribusi Masih Manual

Pencatatan bukti distribusi Function Sheet masih menggunakan buku tanda tangan sehingga proses monitoring dan pencarian riwayat distribusi memerlukan pemeriksaan secara manual.

### 3.2 Arsip Belum Terpusat

Function Sheet disimpan dalam bentuk dokumen fisik maupun file digital yang terpisah sehingga pengelolaan arsip menjadi kurang efektif.

### 3.3 Pencarian Dokumen Kurang Efisien

Marketing memerlukan waktu untuk mencari kembali Function Sheet yang telah dilaksanakan karena belum tersedia sistem pencarian yang terpusat.

### 3.4 Data Belum Dapat Dimanfaatkan

Informasi mengenai event yang telah dilaksanakan belum tersimpan dalam bentuk data yang terstruktur sehingga belum dapat dimanfaatkan sebagai bahan analisis maupun penyusunan laporan.

---

# 4. Solusi yang Diusulkan

INNA Connect merupakan aplikasi web internal yang dirancang sebagai sistem arsip digital dan pencatatan distribusi Function Sheet.

Aplikasi ini tidak menggantikan proses distribusi fisik yang telah menjadi SOP hotel, melainkan melengkapi proses tersebut dengan dokumentasi digital sehingga seluruh informasi event dapat tersimpan secara terstruktur, mudah dicari kembali, serta dapat dimanfaatkan sebagai sumber data untuk kebutuhan administrasi maupun analisis di masa mendatang.

---

# 5. Ruang Lingkup Proyek

## Ruang Lingkup Versi 1 (In Scope)

Fitur yang akan dikembangkan pada versi pertama meliputi:

- Login pengguna (Marketing)
- Dashboard
- Upload Function Sheet (PDF)
- Input informasi event
- Arsip digital Function Sheet
- Pencarian Function Sheet
- Checklist distribusi ke setiap departemen
- Riwayat event

---

## Di Luar Ruang Lingkup (Out of Scope)

Fitur berikut belum menjadi bagian dari versi pertama.

- Generate Function Sheet otomatis
- Notifikasi WhatsApp
- QR Code
- Dashboard analitik
- Persetujuan digital (Digital Approval)
- Aplikasi mobile

---

# 6. Stakeholder

| Stakeholder | Peran |
|--------------|----------------|
| Marketing | Pengguna utama sistem |
| General Manager | Monitoring dan evaluasi |
| Manajemen Hotel | Pengambil keputusan |
| Tim IT | Pemeliharaan sistem (jika diimplementasikan) |

---

# 7. Manfaat Bisnis

## Bagi Divisi Marketing

- Arsip Function Sheet lebih terorganisir.
- Mempermudah pencarian data event.
- Mempermudah dokumentasi distribusi Function Sheet.

## Bagi Manajemen

- Memiliki arsip digital yang terpusat.
- Mendukung proses evaluasi kegiatan event.
- Mempermudah penyusunan laporan.

## Peluang Pengembangan di Masa Depan

Data yang tersimpan pada INNA Connect dapat dimanfaatkan untuk:

- Analisis tren penyelenggaraan event.
- Identifikasi repeat client.
- Analisis penggunaan venue.
- Penyusunan laporan marketing.
- Dashboard Business Intelligence.

---

# 8. Kriteria Keberhasilan

Pengembangan INNA Connect dinyatakan berhasil apabila:

- Marketing dapat mengunggah Function Sheet ke dalam sistem.
- Seluruh Function Sheet tersimpan dalam arsip digital.
- Distribusi Function Sheet dapat didokumentasikan secara digital.
- Function Sheet dapat dicari kembali berdasarkan informasi event.
- Sistem dapat digunakan tanpa mengubah SOP distribusi yang telah berjalan.
