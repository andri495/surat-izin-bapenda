# SIPERIZIN BAPENDA PROVINSI LAMPUNG
### Sistem Informasi Pengelolaan Perizinan Internal & Persetujuan Berjenjang Digital

Aplikasi web full-stack profesional, modern, responsif, dan aman yang dirancang khusus untuk lingkungan kerja **Badan Pendapatan Daerah (BAPENDA) Provinsi Lampung**. Sistem ini memfasilitasi pengajuan surat izin kedinasan oleh aparatur secara online melalui alur persetujuan berjenjang non-bypassable, tanda tangan elektronik tersertifikasi (BSrE BSSN), penerbitan otomatis dokumen PDF resmi ber-Kop dinas, dan verifikasi keaslian publik melalui QR Code anti-manipulasi.

---

## 🏛️ Identitas Aplikasi & Instansi

- **Nama Aplikasi**: SIPERIZIN BAPENDA (Sistem Informasi Pengelolaan Perizinan Internal)
- **Instansi**: Badan Pendapatan Daerah Provinsi Lampung
- **Pemerintah**: Pemerintah Provinsi Lampung
- **Alamat Kantor**: Jl. Beringin No. 4, Komplek Perkantoran Pemprov Lampung, Teluk Betung, Bandar Lampung 35215
- **Website Resmi**: [bapenda.lampungprov.go.id](https://bapenda.lampungprov.go.id)

---

## 🚀 Fitur Utama & Keunggulan Sistem

1. **Alur Persetujuan Berjenjang Non-Bypassable (Strict Sequential Workflow)**
   - **Tahap 1**: Pegawai mengajukan izin (`MENUNGGU_KEPALA_RUANGAN`).
   - **Tahap 2**: Kepala Ruangan / Seksi memeriksa kelengkapan & beban kerja (`MENUNGGU_KEPALA_BIDANG`).
   - **Tahap 3**: Kepala Bidang menelaah substansi kedinasan (`MENUNGGU_KEPALA_BADAN`).
   - **Tahap 4**: Kepala Badan mengesahkan dengan Tanda Tangan Elektronik (`DISETUJUI`).
   - Otomatis menerbitkan Surat Resmi PDF dan QR Code Verifikasi.
   - Hak tolak (`DITOLAK`) dan hak minta perbaikan (`PERLU_REVISI`) yang mengembalikan berkas ke pemohon.
   - Pencegahan persetujuan ganda (*double approval prevention*) & transaksi database ACID.

2. **7 Jenis Surat Izin Kedinasan Terkelola**
   1. *Surat Izin Cuti* (Tahunan, bersalin, alasan penting, sakit, besar - maks 14 hari)
   2. *Surat Izin Tidak Masuk Kerja* (Halangan mendadak, sakit - maks 3 hari)
   3. *Surat Izin Keluar Kantor* (Keperluan tugas lapangan pada jam kerja - maks 1 hari)
   4. *Surat Izin Perjalanan Dinas* (SPPD dalam / luar daerah - maks 7 hari)
   5. *Surat Izin Mengikuti Kegiatan* (Bimtek, workshop, seminar, pelatihan - maks 5 hari)
   6. *Surat Izin Keperluan Pribadi* (Mendesak / keluarga - maks 2 hari)
   7. *Surat Keterangan dan Permohonan Lainnya* (Administrasi kedinasan umum)

3. **Mesin Penerbitan Dokumen PDF Dinas Otomatis (PDFKit Engine)**
   - Kop surat resmi BAPENDA Provinsi Lampung lengkap dengan lambang daerah dan garis ganda standar dinas.
   - Format penomoran otomatis instansi: `800/{SEQ}/V.03/{YEAR}` (contoh: `800/002/V.03/2026`).
   - Identitas lengkap pegawai: Nama, NIP, Pangkat/Golongan Ruang, Jabatan, Unit Kerja, dan Ruangan.
   - Rincian izin, jangka waktu (terbilang), periode pelaksanaan, alasan, dan destinasi/kegiatan.
   - Balai Sertifikasi Elektronik (BSrE) QR Code & E-Signature Stamp Box sah berkekuatan hukum.

4. **Verifikasi Publik Dokumen & QR Code (Anti-Manipulasi)**
   - Halaman publik `/verifikasi/[code]` yang dapat dipindai langsung dengan kamera smartphone.
   - Menampilkan status keabsahan dokumen, penerbit, nomor surat, identitas pegawai, tanggal pengesahan, dan cryptographic checksum (SHA-256).
   - Pencatatan otomatis frekuensi dan IP pemindai dokumen.

5. **Role-Based Access Control (RBAC) & Dashboard Terpersonalisasi**
   - Dashboard Pegawai: Statistik pribadi, antrean izin, riwayat, tombol buat izin baru.
   - Dashboard Kepala Ruangan: Antrean pengajuan ruangan, status pemeriksaan.
   - Dashboard Kepala Bidang: Antrean telaah bidang, riwayat persetujuan bidang.
   - Dashboard Kepala Badan: Pengesahan akhir TTE, metrik bulanan, grafik distribusi perizinan (Recharts).
   - Dashboard Administrator: Pengelolaan data master pegawai, unit kerja, jenis surat, template, dan audit trail.

6. **Jejak Audit Log Permanen (Immutable Audit Trail)**
   - Mencatat seluruh perpindahan status, login, keputusan persetujuan, penolakan, revisi, penerbitan surat, IP address, user-agent, dan hash tanda tangan.

7. **Fitur Pengujian Cepat (Quick Demo Role Switcher)**
   - Tombol seleksi peran instan di navbar untuk memudahkan penguji berpindah akun antara Pegawai, Ka. Ruangan, Ka. Bidang, Ka. Badan, dan Administrator tanpa perlu bolak-balik logout.

---

## 🔑 Akun Demo Pengujian

Aplikasi telah dilengkapi basis data realistis pejabat dan pegawai BAPENDA Provinsi Lampung:

| Peran (Role) | Username | Password | Nama Pejabat / Pegawai | Jabatan Kedinasan |
|---|---|---|---|---|
| **Pegawai (Pemohon 1)** | `pegawai` | `password123` | Rian Pratama, S.Kom. | Pengelola Sistem Informasi Perpajakan |
| **Pegawai (Pemohon 2)** | `pegawai2` | `password123` | Nurul Hidayah, A.Md. | Pengadministrasi Pelayanan Pajak |
| **Kepala Ruangan** | `karuangan` | `password123` | Dra. Hj. Siti Rahmawati, M.M. | Kepala Seksi Pendataan & Pendaftaran Pajak |
| **Kepala Bidang** | `kabid` | `password123` | H. Ahmad Fauzi, S.E., M.Si. | Kepala Bidang Pajak Daerah |
| **Kepala Badan (TTE)** | `kaban` | `password123` | Dr. Ir. H. Slamet Riadi, M.M. | Kepala Badan Pendapatan Daerah Prov. Lampung |
| **Administrator** | `admin` | `admin123` | Administrator SIPERIZIN | Pranata Komputer Ahli Muda |

---

## 💻 Arsitektur Teknologi

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS (Navy Blue `#0F2744`, White, Gold Accent `#D97706`)
- **Backend**: Next.js API Routes (Serverless / Node.js Engine)
- **Database**: PostgreSQL (Prisma ORM)
- **Autentikasi**: JWT Session (HTTP-Only Secure Cookie), Bcrypt.js Password Hashing
- **Mesin Dokumen PDF**: PDFKit Server-Side Vector Rendering
- **Verifikasi & QR Code**: QRCode Canvas Generator & SHA-256 Checksum Engine
- **Visualisasi & Grafik**: Recharts Data Analytics Library

### Struktur Kode Berdasarkan Fitur

Halaman URL tetap didefinisikan di `src/app`, sedangkan implementasi tampilan disimpan terpisah di `src/features`. Dengan begitu, kode setiap fitur mudah ditemukan dan dirapikan tanpa mengubah alamat halaman.

```text
src/
├── app/                         # Pintu URL Next.js dan API
│   ├── api/auth/                # Endpoint login, daftar, logout, dan sesi
│   ├── api/requests/            # Endpoint pengajuan dan persetujuan
│   ├── admin/                   # URL halaman administrator
│   ├── dashboard/page.tsx       # Menghubungkan URL ke halaman fitur
│   └── login/page.tsx
├── features/
│   ├── admin/pages/             # Halaman pengelolaan admin
│   ├── approvals/pages/         # Halaman persetujuan
│   ├── archive/pages/           # Halaman arsip
│   ├── auth/pages/              # Halaman login dan autentikasi
│   ├── dashboard/pages/         # Dashboard
│   ├── home/pages/              # Halaman utama
│   ├── reports/pages/           # Laporan
│   ├── requests/pages/          # Daftar, buat, detail, dan edit pengajuan
│   ├── settings/pages/          # Pengaturan akun
│   └── verification/pages/      # Pencarian dan verifikasi surat
├── components/                  # Komponen bersama, seperti navbar dan badge
└── lib/                         # Utilitas bersama, autentikasi, dan workflow

prisma/
├── seed.js                      # Menjalankan proses seed secara berurutan
└── seed-data/                   # Data master, pengguna, pengajuan, dan lainnya
```

Contoh: untuk mengubah tampilan login, buka `src/features/auth/pages/LoginPage.tsx`. File `src/app/login/page.tsx` hanya menghubungkan URL `/login` ke tampilan tersebut. Halaman lain memakai pola yang sama; endpoint API tetap berada di `src/app/api` sesuai kelompok fiturnya.

---

## 🗄️ Rancangan Database (16 Tabel Relasional)

1. `roles` (Hak akses: PEGAWAI, KEPALA_RUANGAN, KEPALA_BIDANG, KEPALA_BADAN, ADMIN)
2. `departments` (Bidang di BAPENDA Lampung: Sekretariat, Bidang Pajak Daerah, Retribusi, Pengawasan)
3. `rooms` (Ruangan/Seksi: Subbagian Kepegawaian, Seksi Pendataan, Seksi Penetapan, dll)
4. `users` (Akun otentikasi login, password hash, status aktif)
5. `employees` (Profil NIP, Nama, Pangkat/Golongan, Jabatan, Kontak, Relasi User)
6. `letter_templates` (Template surat dinas, kop resmi, format penomoran, redaksi hukum)
7. `letter_types` (7 jenis surat izin, kuota hari maksimal, aturan kewajiban lampiran)
8. `approval_workflows` (Definisi skema alur persetujuan instansi)
9. `approval_steps` (Tahapan alur: Step 1 Ka Ruangan, Step 2 Ka Bidang, Step 3 Ka Badan)
10. `letter_requests` (Entitas pengajuan surat izin, tanggal, durasi, alasan, destinasi, lampiran, status)
11. `approvals` (Keputusan persetujuan setiap pejabat, timestamp, catatan, digital signature hash)
12. `letter_documents` (Dokumen surat resmi yang diterbitkan, nomor urut dinas, SHA-256 hash, hitungan unduh)
13. `digital_signatures` (Sertifikat elektronik BSrE pejabat, masa berlaku, status aktif)
14. `document_verifications` (Token verifikasi publik, QR Code PNG data URL, log verifikasi)
15. `notifications` (Notifikasi dalam aplikasi berpenghitung unread & simulasi WA/Email)
16. `audit_logs` (Jejak audit permanen: siapa, kapan, aksi, entitas, rincian data, IP, user-agent)

---

## 🛠️ Panduan Instalasi & Menjalankan Lokal

### Prasyarat
- Node.js versi 18+ (disarankan Node.js 20 atau 22)
- PostgreSQL Server 14+ (Lokal, Docker, atau Cloud seperti Neon / Supabase)

### Langkah Pemasangan:

1. **Clone atau Buka Direktori Proyek**:
   ```bash
   cd "codingan akhir"
   ```

2. **Salin File Konfigurasi Environment**:
   ```bash
   cp .env.example .env
   ```
   Sesuaikan `DATABASE_URL` dengan kredensial PostgreSQL Anda:
   ```env
   DATABASE_URL="postgresql://postgres:password@localhost:5432/siperizin_bapenda?schema=public"
   JWT_SECRET="siperizin-bapenda-provinsi-lampung-secret-key-2026"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```

3. **Install Dependensi**:
   ```bash
   npm install
   ```

4. **Sinkronisasi Database & Generate Prisma Client**:
   ```bash
   npx prisma db push
   ```

5. **Isi Data Awal (Seeding Akun & Master Data)**:
   ```bash
   node prisma/seed.js
   ```

6. **Jalankan Aplikasi dalam Mode Development**:
   ```bash
   npm run dev
   ```
   Aplikasi dapat diakses melalui browser di: [http://localhost:3000](http://localhost:3000)

7. **Build & Jalankan Mode Production**:
   ```bash
   npm run build
   npm start
   ```

---

## 📑 Halaman Sistem yang Tersedia

| No | Halaman | Rute URL | Deskripsi |
|---|---|---|---|
| 1 | **Login** | `/login` | Masuk ke sistem dengan preset 5 akun demo instan |
| 2 | **Dashboard** | `/dashboard` | Dashboard dinamis adaptif sesuai peran pengguna |
| 3 | **Buat Pengajuan** | `/pengajuan/baru` | Formulir pengajuan 7 jenis izin dengan validasi otomatis |
| 4 | **Daftar Pengajuan** | `/pengajuan` | Tabel pengajuan dengan pencarian, filter status & jenis surat |
| 5 | **Detail Pengajuan** | `/pengajuan/[id]` | Rincian lengkap, dokumen lampiran, timeline persetujuan & panel aksi pejabat |
| 6 | **Revisi Pengajuan** | `/pengajuan/[id]/edit` | Formulir perbaikan berkas yang diminta revisi oleh pemeriksa |
| 7 | **Persetujuan Ruangan** | `/persetujuan/ruangan` | Antrean khusus pemeriksaan awal Kepala Ruangan/Seksi (Tahap 1) |
| 8 | **Persetujuan Bidang** | `/persetujuan/bidang` | Antrean khusus telaah lanjutan Kepala Bidang (Tahap 2) |
| 9 | **Pengesahan Ka. Badan**| `/persetujuan/kaban` | Antrean pengesahan akhir & TTE elektronik Kepala Badan (Tahap 3) |
| 10 | **Riwayat Persetujuan**| `/persetujuan/riwayat` | Catatan seluruh keputusan dan tanda tangan pejabat |
| 11 | **Arsip Surat Resmi** | `/arsip` | Repositori seluruh surat izin yang telah diterbitkan sistem |
| 12 | **Verifikasi Pencarian**| `/verifikasi` | Formulir publik pengecekan nomor dokumen atau token verifikasi |
| 13 | **Verifikasi QR Code** | `/verifikasi/[code]` | Halaman verifikasi publik keabsahan dokumen ber-QR Code |
| 14 | **Data Pegawai** | `/admin/pegawai` | Master data NIP, pangkat, jabatan, hak akses, dan status TTE |
| 15 | **Bidang & Ruangan** | `/admin/unit-kerja` | Struktur organisasi dan hierarki penempatan pegawai |
| 16 | **Jenis Surat Izin** | `/admin/jenis-surat` | Konfigurasi kuota hari maksimal dan aturan dokumen lampiran |
| 17 | **Template Surat** | `/admin/template` | Format kop surat dinas dan penomoran otomatis |
| 18 | **Jejak Audit Log** | `/admin/audit-log` | Log aktivitas anti-manipulasi untuk kepatuhan & transparansi |
| 19 | **Laporan & Statistik**| `/laporan` | Analitik tren izin bulanan, distribusi kategori, & fitur cetak |
| 20 | **Pengaturan Akun** | `/pengaturan` | Profil pegawai, sertifikat digital TTE, dan pembaruan sandi |

---

## 🔒 Keamanan & Integritas Data

- **Otorisasi Backend**: Hak akses diperiksa secara ketat di layer server API, bukan hanya menyembunyikan tombol UI.
- **Integritas Anti-Pemalsuan**: Setiap surat resmi memiliki hash SHA-256 yang merekam nomor surat, data permohonan, dan timestamp pengesahan.
- **Kepatuhan Regulasi**: Mendukung ketentuan UU ITE No. 11/2008 Pasal 5 Ayat 1 mengenai keabsahan alat bukti dokumen dan informasi elektronik di instansi pemerintah.

---
**Pemerintah Provinsi Lampung — Badan Pendapatan Daerah**  
*Mewujudkan Tata Kelola Pelayanan Kedinasan yang Akuntabel, Cepat, dan Transparan.*
