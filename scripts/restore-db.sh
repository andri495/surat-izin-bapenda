#!/bin/bash
# ==============================================================================
# SIPERIZIN BAPENDA - SCRIPT RESTORE DATABASE (POSTGRESQL)
# ==============================================================================

set -e

if [ -z "$1" ]; then
    echo "Penggunaan: ./scripts/restore-db.sh <file_cadangan.sql atau file_cadangan.sql.gz>"
    echo "Contoh: ./scripts/restore-db.sh backups/siperizin_bapenda_clean_master.sql"
    exit 1
fi

FILE="$1"
DB_NAME="siperizin_bapenda"
DB_USER="muhammadandriansyah"
DB_HOST="localhost"
DB_PORT="5432"

if [ ! -f "$FILE" ]; then
    echo "Error: Berkas $FILE tidak ditemukan!"
    exit 1
fi

echo "PERINGATAN: Ini akan menimpa seluruh data pada database $DB_NAME!"
read -p "Apakah Anda yakin ingin melanjutkan restore? (y/N): " CONFIRM
if [[ "$CONFIRM" != "y" && "$CONFIRM" != "Y" ]]; then
    echo "Operasi restore dibatalkan."
    exit 0
fi

echo "Memulihkan database dari $FILE ..."

if [[ "$FILE" == *.gz ]]; then
    gunzip -c "$FILE" | /opt/homebrew/bin/psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME"
else
    /opt/homebrew/bin/psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" < "$FILE"
fi

echo "Database $DB_NAME berhasil dipulihkan dari $FILE!"

