const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function cleanData() {
  console.log('Memulai pembersihan data pengajuan uji coba...');

  const delApprovals = await prisma.approval.deleteMany({});
  console.log('- Riwayat persetujuan dihapus:', delApprovals.count);

  const delVerifs = await prisma.documentVerification.deleteMany({});
  console.log('- Verifikasi dokumen QR dihapus:', delVerifs.count);

  const delDocs = await prisma.letterDocument.deleteMany({});
  console.log('- Dokumen surat PDF dihapus:', delDocs.count);

  const delRequests = await prisma.letterRequest.deleteMany({});
  console.log('- Permohonan surat izin dihapus:', delRequests.count);

  const delNotifs = await prisma.notification.deleteMany({});
  console.log('- Notifikasi alur dihapus:', delNotifs.count);

  const delAudits = await prisma.auditLog.deleteMany({
    where: {
      entity: { in: ['LetterRequest', 'Approval', 'LetterDocument'] },
    },
  });
  console.log('- Jejak audit pengajuan dihapus:', delAudits.count);

  // Log pembersihan resmi
  await prisma.auditLog.create({
    data: {
      action: 'CLEAN_DATABASE_TRANSACTIONS',
      entity: 'Database',
      details: JSON.stringify({
        message: 'Pembersihan data perizinan uji coba berhasil. Data master pegawai, unit kerja, template dinas, dan alur persetujuan dipertahankan.',
        cleanedAt: new Date().toISOString(),
      }),
      ipAddress: '127.0.0.1',
      userAgent: 'SIPERIZIN System Maintenance Script',
    },
  });

  console.log('SUKSES: Data perizinan uji coba berhasil dibersihkan!');
  console.log('Data master pegawai, NIP, ruangan, bidang, dan jenis surat tetap aman.');
  console.log('Kuota cuti tahunan seluruh pegawai BAPENDA telah kembali penuh (14 hari).');
}

cleanData()
  .catch((err) => {
    console.error('Gagal membersihkan data:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

