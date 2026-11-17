# PANDUAN PEMELIHARAAN & PERSISTENSI BASIS DATA (1 TAHUN)
## SISTEM INFORMASI SIPERIZIN BAPENDA PROVINSI LAMPUNG

Dokumen ini menjelaskan arsitektur persistensi basis data, pencadangan berkala, dan retensi data perizinan pegawai BAPENDA Provinsi Lampung agar aman dan tidak hilang selama 1 tahun atau lebih.

---

### 1. Arsitektur Basis Data PostgreSQL (Lokal & Terisolasi)

- **Engine**: PostgreSQL 16
- **Database**: `siperizin_bapenda`
- **Host**: `localhost:5432`
- **User**: `muhammadandriansyah`
- **Layanan Latar Belakang (macOS LaunchAgent)**:
  Layanan PostgreSQL berjalan otomatis di latar belakang melalui Homebrew LaunchAgent:
  ```bash
  ~/Library/LaunchAgents/sh.brew.postgresql@16.plist
  ```
  > [!IMPORTANT]
  > Basis data ini **TIDAK AKAN HILANG** ketika aplikasi ditutup, terminal ditutup, maupun saat komputer/laptop dimatikan atau di-restart. Seluruh data tabel dan berkas fisik tersimpan secara permanen pada direktori partisi hard drive macOS:
  > `/opt/homebrew/var/postgresql@16/`

---

### 2. Kebijakan Pencadangan (Backup Policy) & Retensi 365 Hari

Sistem dilengkapi skrip otomatis pencadangan dan pembersihan berkas kedaluwarsa dengan batas waktu **365 Hari (1 Tahun Penuh)**:

1. **Skrip Pencadangan**: [scripts/backup-db.sh](file:///Users/muhammadandriansyah/Documents/codingan%20akhir/scripts/backup-db.sh)
   - Membuat arsip dump SQL terkompresi `.sql.gz` di folder `backups/`.
   - Menghapus cadangan yang usianya melebihi 365 hari secara otomatis.
   - Mencatat setiap proses pencadangan ke `backups/backup.log`.

2. **Skrip Pemulihan (Restore)**: [scripts/restore-db.sh](file:///Users/muhammadandriansyah/Documents/codingan%20akhir/scripts/restore-db.sh)
   - Digunakan untuk memulihkan basis data dari berkas `.sql` atau `.sql.gz`.

3. **Skrip Pembersihan Transaksi Uji Coba**: [scripts/clean-requests.js](file:///Users/muhammadandriansyah/Documents/codingan%20akhir/scripts/clean-requests.js)
   - Membersihkan hanya data pengajuan izin dan riwayat persetujuan, dengan tetap menjaga utuh data master pegawai, NIP, jabatan, unit kerja, alur persetujuan, dan mengembalikan hak cuti tahunan pegawai ke 14 hari penuh.

---

### 3. Otomatisasi Pencadangan Harian (Cron Job macOS)

Untuk menjadwalkan pencadangan otomatis setiap malam pukul 23:00 WIB:

```bash
# Buka crontab
crontab -e

# Tambahkan baris berikut (setiap hari jam 23:00):
0 23 * * * /Users/muhammadandriansyah/Documents/codingan\ akhir/scripts/backup-db.sh >> /Users/muhammadandriansyah/Documents/codingan\ akhir/backups/cron.log 2>&1
```

---

### 4. Manajemen Lewat Halaman Antarmuka Web (UI)

Administrator dan Kepala Badan dapat mengelola database langsung dari menu:
**Menu Utama -> Manajemen Sistem -> Cadangan & Database** ([http://localhost:3000/admin/database](http://localhost:3000/admin/database)).

Tersedia tombol satu klik untuk:
- **Unduh Cadangan .SQL**: Mengunduh salinan dump basis data langsung ke laptop untuk diarsipkan ke Google Drive atau flashdisk.
- **Buat Snapshot Sekarang**: Menjalankan skrip backup server.
- **Bersihkan Transaksi Izin**: Membersihkan berkas pengajuan tanpa merusak data pegawai.

