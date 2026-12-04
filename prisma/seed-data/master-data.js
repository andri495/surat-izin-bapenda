async function seedMasterData(prisma) {
  // 1. Roles
  const rolesData = [
    { code: 'PEGAWAI', name: 'Pegawai / Pemohon', description: 'Pegawai pemohon surat izin', level: 1 },
    { code: 'KEPALA_RUANGAN', name: 'Kepala Ruangan / Seksi', description: 'Pemeriksa tahap pertama tingkat ruangan/seksi', level: 2 },
    { code: 'KEPALA_BIDANG', name: 'Kepala Bidang', description: 'Pemeriksa tahap kedua tingkat bidang', level: 3 },
    { code: 'KEPALA_BADAN', name: 'Kepala Badan', description: 'Pejabat penandatangan dan persetujuan akhir tingkat badan', level: 4 },
    { code: 'ADMIN', name: 'Administrator Sistem', description: 'Pengelola master data, user, template dan sistem', level: 99 },
  ];

  const roles = {};
  for (const r of rolesData) {
    const role = await prisma.role.upsert({
      where: { code: r.code },
      update: r,
      create: r,
    });
    roles[r.code] = role;
  }
  console.log('Roles created/updated.');

  // 2. Departments
  const deptData = [
    { code: 'SEKRETARIAT', name: 'Sekretariat', description: 'Pelayanan administrasi umum, keuangan, dan kepegawaian' },
    { code: 'PAJAK_DAERAH', name: 'Bidang Pajak Daerah', description: 'Pengelolaan pendapatan pajak daerah Provinsi Lampung' },
    { code: 'RETRIBUSI', name: 'Bidang Retribusi dan Pendapatan Lain-lain', description: 'Pengelolaan retribusi dan lain-lain pendapatan sah' },
    { code: 'PENGAWASAN', name: 'Bidang Pembinaan dan Pengawasan', description: 'Pengawasan, pengendalian, dan teknologi informasi perpajakan' },
  ];

  const departments = {};
  for (const d of deptData) {
    const dept = await prisma.department.upsert({
      where: { code: d.code },
      update: d,
      create: d,
    });
    departments[d.code] = dept;
  }
  console.log('Departments created/updated.');

  // 3. Rooms
  const roomData = [
    { code: 'SUB_KEPEGAWAIAN', name: 'Subbagian Umum & Kepegawaian', departmentId: departments['SEKRETARIAT'].id },
    { code: 'SUB_KEUANGAN', name: 'Subbagian Keuangan & Aset', departmentId: departments['SEKRETARIAT'].id },
    { code: 'SEKSI_PENDATAAN', name: 'Seksi Pendataan & Pendaftaran Pajak', departmentId: departments['PAJAK_DAERAH'].id },
    { code: 'SEKSI_PENETAPAN', name: 'Seksi Penetapan & Penagihan Pajak', departmentId: departments['PAJAK_DAERAH'].id },
    { code: 'SEKSI_RETRIBUSI', name: 'Seksi Retribusi Daerah', departmentId: departments['RETRIBUSI'].id },
    { code: 'SEKSI_IT_WAS', name: 'Seksi Pengawasan & TI Perpajakan', departmentId: departments['PENGAWASAN'].id },
  ];

  const rooms = {};
  for (const rm of roomData) {
    const room = await prisma.room.upsert({
      where: { code: rm.code },
      update: rm,
      create: rm,
    });
    rooms[rm.code] = room;
  }
  console.log('Rooms created/updated.');

  // 4. Letter Template
  const defaultTemplate = await prisma.letterTemplate.upsert({
    where: { code: 'STD_IZIN_2026' },
    update: {},
    create: {
      name: 'Template Standar Surat Izin BAPENDA Lampung',
      code: 'STD_IZIN_2026',
      institutionName: 'PEMERINTAH PROVINSI LAMPUNG',
      agencyName: 'BADAN PENDAPATAN DAERAH',
      agencyAddress: 'Jl. Beringin No. 4, Komplek Perkantoran Pemprov Lampung, Teluk Betung, Bandar Lampung',
      agencyContact: 'Telepon: (0721) 481234 | Pos: 35215 | Pos-el: bapenda@lampungprov.go.id',
      headerTitle: 'SURAT IZIN',
      numberingFormat: '800/{SEQ}/V.03/{YEAR}',
      bodyTemplate: 'Kepala Badan Pendapatan Daerah Provinsi Lampung dengan ini memberikan izin kepada pegawai yang bersangkutan sesuai dengan rincian permohonan terlampir.',
      footerNote: 'Surat ini diterbitkan secara sah dan ditandatangani secara elektronik menggunakan sertifikat digital tersertifikasi.',
    },
  });

  // 5. Letter Types (7 Jenis Sesuai Ketentuan)
  const letterTypesData = [
    {
      code: 'CUTI',
      name: 'Surat Izin Cuti',
      description: 'Pengajuan cuti tahunan pegawai. Minimal pengajuan 3 hari kerja, kuota maksimal 14 hari per tahun.',
      minDays: 3,
      maxDays: 14,
      annualQuota: 14,
      requiresAttachment: false,
      attachmentLabel: null,
      templateId: defaultTemplate.id,
    },
    {
      code: 'SAKIT',
      name: 'Surat Izin Sakit',
      description: 'Izin tidak hadir bekerja karena sakit. Wajib melampirkan Surat Keterangan Dokter dari fasilitas kesehatan resmi.',
      minDays: 1,
      maxDays: 14,
      annualQuota: 30,
      requiresAttachment: true,
      attachmentLabel: 'Surat Keterangan Dokter / Klinik / Rumah Sakit',
      templateId: defaultTemplate.id,
    },
    {
      code: 'TIDAK_MASUK',
      name: 'Surat Izin Tidak Masuk Kerja',
      description: 'Izin tidak hadir dalam kedinasan karena keperluan dinas khusus atau halangan mendadak.',
      minDays: 1,
      maxDays: 3,
      requiresAttachment: false,
      attachmentLabel: null,
      templateId: defaultTemplate.id,
    },
    {
      code: 'KELUAR_KANTOR',
      name: 'Surat Izin Keluar Kantor',
      description: 'Izin meninggalkan kantor sementara pada jam kerja untuk keperluan resmi kedinasan/mendesak.',
      maxDays: 1,
      requiresAttachment: false,
      attachmentLabel: null,
      templateId: defaultTemplate.id,
    },
    {
      code: 'PERJALANAN_DINAS',
      name: 'Surat Izin Perjalanan Dinas',
      description: 'Surat tugas dan izin perjalanan dinas dalam/luar daerah BAPENDA Provinsi Lampung.',
      maxDays: 7,
      requiresAttachment: true,
      attachmentLabel: 'Surat Undangan / Kerangka Acuan Kerja (KAK)',
      templateId: defaultTemplate.id,
    },
    {
      code: 'MENGIKUTI_KEGIATAN',
      name: 'Surat Izin Mengikuti Kegiatan',
      description: 'Izin mengikuti bimtek, workshop, seminar, sosialisasi, atau pelatihan kedinasan.',
      maxDays: 5,
      requiresAttachment: true,
      attachmentLabel: 'Surat Undangan Bimtek / Brosur Pelatihan',
      templateId: defaultTemplate.id,
    },
    {
      code: 'KEPERLUAN_PRIBADI',
      name: 'Surat Izin Keperluan Pribadi',
      description: 'Izin meninggalkan tugas kedinasan untuk urusan keluarga mendesak atau keperluan pribadi.',
      maxDays: 2,
      requiresAttachment: false,
      attachmentLabel: null,
      templateId: defaultTemplate.id,
    },
    {
      code: 'KETERANGAN_LAIN',
      name: 'Surat Keterangan dan Permohonan Lainnya',
      description: 'Surat keterangan kedinasan dan permohonan administratif internal lainnya.',
      maxDays: 30,
      requiresAttachment: true,
      attachmentLabel: 'Dokumen Dasar Permohonan',
      templateId: defaultTemplate.id,
    },
  ];

  const letterTypes = {};
  for (const lt of letterTypesData) {
    const letterType = await prisma.letterType.upsert({
      where: { code: lt.code },
      update: lt,
      create: lt,
    });
    letterTypes[lt.code] = letterType;
  }
  console.log('Letter types created/updated.');

  // 6. Approval Workflow & Steps
  const workflow = await prisma.approvalWorkflow.upsert({
    where: { id: 'wf-bapenda-standard' },
    update: {},
    create: {
      id: 'wf-bapenda-standard',
      name: 'Workflow Berjenjang BAPENDA Lampung (Ruangan -> Bidang -> Kaban)',
      description: 'Alur persetujuan 3 tingkat: Kepala Ruangan, Kepala Bidang, Kepala Badan',
      isActive: true,
    },
  });

  const stepsData = [
    { stepOrder: 1, roleCode: 'KEPALA_RUANGAN', title: 'Pemeriksaan & Verifikasi Kepala Ruangan', isFinal: false },
    { stepOrder: 2, roleCode: 'KEPALA_BIDANG', title: 'Telaah & Verifikasi Kepala Bidang', isFinal: false },
    { stepOrder: 3, roleCode: 'KEPALA_BADAN', title: 'Persetujuan Akhir & Penerbitan Surat Kepala Badan', isFinal: true },
  ];

  for (const s of stepsData) {
    await prisma.approvalStep.upsert({
      where: {
        workflowId_stepOrder: {
          workflowId: workflow.id,
          stepOrder: s.stepOrder,
        },
      },
      update: s,
      create: {
        workflowId: workflow.id,
        ...s,
      },
    });
  }
  console.log('Approval workflow and steps created/updated.');

  return { roles, departments, rooms, letterTypes, workflow };
}

module.exports = seedMasterData;
