async function seedNotifications(prisma, { employees }) {
  // 9. Initial Notifications
  const sampleNotifications = [
    {
      userId: employees['karuangan'].userId,
      title: 'Pengajuan Baru Masuk',
      message: 'Pegawai Nurul Hidayah mengajukan Surat Izin Keluar Kantor (REQ-202611-004). Mohon diperiksa.',
      type: 'APPROVAL_REQUIRED',
      link: '/persetujuan/ruangan',
    },
    {
      userId: employees['kabid'].userId,
      title: 'Pemeriksaan Pengajuan Lanjutan',
      message: 'Pengajuan Surat Izin Mengikuti Kegiatan (REQ-202611-003) telah disetujui Kepala Ruangan dan menanti telaah Anda.',
      type: 'APPROVAL_REQUIRED',
      link: '/persetujuan/bidang',
    },
    {
      userId: employees['kaban'].userId,
      title: 'Persetujuan Akhir Menunggu',
      message: 'Pengajuan Perjalanan Dinas (REQ-202611-002) telah disetujui Ka Ruangan & Ka Bidang. Menunggu persetujuan dan TTE Anda.',
      type: 'APPROVAL_REQUIRED',
      link: '/persetujuan/kaban',
    },
    {
      userId: employees['pegawai'].userId,
      title: 'Surat Izin Diterbitkan',
      message: 'Pengajuan Surat Izin Cuti (REQ-202611-001) telah disetujui penuh oleh Kepala Badan. Dokumen resmi siap diunduh.',
      type: 'APPROVED',
      link: '/pengajuan/REQ-202611-001',
    },
    {
      userId: employees['pegawai'].userId,
      title: 'Permintaan Perbaikan Dokumen',
      message: 'Pengajuan Surat Izin Tidak Masuk Kerja (REQ-202611-005) memerlukan revisi: Lampirkan surat dokter.',
      type: 'REVISION',
      link: '/pengajuan/REQ-202611-005',
    },
  ];

  for (const n of sampleNotifications) {
    if (n.userId) {
      await prisma.notification.create({
        data: n,
      });
    }
  }
}

module.exports = seedNotifications;
