#!/bin/bash
# ==============================================================================
# SIPERIZIN BAPENDA - SCRIPT CADANGAN OTOMATIS DATABASE (POSTGRESQL)
# Retensi: 365 Hari (1 Tahun Penuh)
# ==============================================================================

set -e

# Lokasi direktori kerja
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
BACKUP_DIR="$PROJECT_ROOT/backups"
LOG_FILE="$BACKUP_DIR/backup.log"

# Konfigurasi Database
DB_NAME="siperizin_bapenda"
DB_USER="muhammadandriansyah"
DB_HOST="localhost"
DB_PORT="5432"

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/siperizin_${DB_NAME}_${TIMESTAMP}.sql"
COMPRESSED_FILE="${BACKUP_FILE}.gz"

mkdir -p "$BACKUP_DIR"

echo "==================================================" >> "$LOG_FILE"
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Memulai proses pencadangan database: $DB_NAME" >> "$LOG_FILE"

# Jalankan pg_dump
if /opt/homebrew/bin/pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -F p > "$BACKUP_FILE"; then
    # Kompresi file SQL dengan gzip
    gzip -9 "$BACKUP_FILE"
    FILE_SIZE=$(du -h "$COMPRESSED_FILE" | cut -f1)
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Berhasil membuat cadangan: $COMPRESSED_FILE (Ukuran: $FILE_SIZE)" >> "$LOG_FILE"
    echo "Pencadangan Berhasil: $COMPRESSED_FILE ($FILE_SIZE)"
else
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] ERROR: Gagal mencadangkan database $DB_NAME" >> "$LOG_FILE"
    echo "ERROR: Gagal mencadangkan database."
    exit 1
fi

# Kebijakan Retensi 1 Tahun (Hapus file cadangan yang lebih dari 365 hari)
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Memeriksa retensi cadangan (maksimal 365 hari)..." >> "$LOG_FILE"
DELETED_COUNT=$(find "$BACKUP_DIR" -name "siperizin_${DB_NAME}_*.sql.gz" -type f -mtime +365 | wc -l | tr -d ' ')
find "$BACKUP_DIR" -name "siperizin_${DB_NAME}_*.sql.gz" -type f -mtime +365 -delete
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Berkas kedaluwarsa dibersihkan: $DELETED_COUNT berkas" >> "$LOG_FILE"
echo "Retensi 1 Tahun Aktif. Berkas lama dihapus: $DELETED_COUNT."
echo "==================================================" >> "$LOG_FILE"

