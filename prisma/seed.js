const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding SIPERIZIN BAPENDA database...');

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

  // 7. Users & Employees
  const defaultPassword = await bcrypt.hash('password123', 10);
  const adminPassword = await bcrypt.hash('admin123', 10);

  const usersData = [
    {
      username: 'kaban',
      email: 'kaban@lampungprov.go.id',
      passwordHash: defaultPassword,
      roleId: roles['KEPALA_BADAN'].id,
      employee: {
        nip: '197205141998031002',
        name: 'Dr. Ir. H. Slamet Riadi, M.M.',
        gender: 'L',
        rank: 'Pembina Utama Madya (IV/d)',
        position: 'Kepala Badan Pendapatan Daerah Provinsi Lampung',
        phone: '081272001122',
        email: 'kaban@lampungprov.go.id',
        departmentId: null,
        roomId: null,
      },
      certNumber: 'BSRE-BAPENDA-KABAN-001',
    },
    {
      username: 'kabid',
      email: 'kabid.pajak@lampungprov.go.id',
      passwordHash: defaultPassword,
      roleId: roles['KEPALA_BIDANG'].id,
      employee: {
        nip: '197608122002121003',
        name: 'H. Ahmad Fauzi, S.E., M.Si.',
        gender: 'L',
        rank: 'Pembina Tingkat I (IV/b)',
        position: 'Kepala Bidang Pajak Daerah',
        phone: '081373112233',
        email: 'kabid.pajak@lampungprov.go.id',
        departmentId: departments['PAJAK_DAERAH'].id,
        roomId: null,
      },
      certNumber: 'BSRE-BAPENDA-KABID-002',
    },
    {
      username: 'karuangan',
      email: 'karuangan.pajak@lampungprov.go.id',
      passwordHash: defaultPassword,
      roleId: roles['KEPALA_RUANGAN'].id,
      employee: {
        nip: '198104192006042005',
        name: 'Dra. Hj. Siti Rahmawati, M.M.',
        gender: 'P',
        rank: 'Penata Tingkat I (III/d)',
        position: 'Kepala Seksi Pendataan & Pendaftaran Pajak',
        phone: '081279223344',
        email: 'karuangan.pajak@lampungprov.go.id',
        departmentId: departments['PAJAK_DAERAH'].id,
        roomId: rooms['SEKSI_PENDATAAN'].id,
      },
      certNumber: 'BSRE-BAPENDA-KARUANGAN-003',
    },
    {
      username: 'pegawai',
      email: 'rian.pratama@lampungprov.go.id',
      passwordHash: defaultPassword,
      roleId: roles['PEGAWAI'].id,
      employee: {
        nip: '199403152020121004',
        name: 'Rian Pratama, S.Kom.',
        gender: 'L',
        rank: 'Penata Muda (III/a)',
        position: 'Pengelola Sistem Informasi Perpajakan',
        phone: '082181334455',
        email: 'rian.pratama@lampungprov.go.id',
        departmentId: departments['PAJAK_DAERAH'].id,
        roomId: rooms['SEKSI_PENDATAAN'].id,
      },
    },
    {
      username: 'pegawai2',
      email: 'nurul.hidayah@lampungprov.go.id',
      passwordHash: defaultPassword,
      roleId: roles['PEGAWAI'].id,
      employee: {
        nip: '199710202022032008',
        name: 'Nurul Hidayah, A.Md.',
        gender: 'P',
        rank: 'Pengatur (II/c)',
        position: 'Pengadministrasi Pelayanan Pajak',
        phone: '085269445566',
        email: 'nurul.hidayah@lampungprov.go.id',
        departmentId: departments['PAJAK_DAERAH'].id,
        roomId: rooms['SEKSI_PENDATAAN'].id,
      },
    },
    {
      username: 'admin',
      email: 'admin.siperizin@lampungprov.go.id',
      passwordHash: adminPassword,
      roleId: roles['ADMIN'].id,
      employee: {
        nip: '199001012015011001',
        name: 'Administrator SIPERIZIN',
        gender: 'L',
        rank: 'Penata (III/c)',
        position: 'Pranata Komputer Ahli Muda / Administrator',
        phone: '081179009988',
        email: 'admin.siperizin@lampungprov.go.id',
        departmentId: departments['PENGAWASAN'].id,
        roomId: rooms['SEKSI_IT_WAS'].id,
      },
    },
  ];

  const employees = {};
  for (const u of usersData) {
    const user = await prisma.user.upsert({
      where: { username: u.username },
      update: {
        email: u.email,
        passwordHash: u.passwordHash,
        roleId: u.roleId,
      },
      create: {
        username: u.username,
        email: u.email,
        passwordHash: u.passwordHash,
        roleId: u.roleId,
      },
    });

    const emp = await prisma.employee.upsert({
      where: { nip: u.employee.nip },
      update: {
        name: u.employee.name,
        rank: u.employee.rank,
        position: u.employee.position,
        departmentId: u.employee.departmentId,
        roomId: u.employee.roomId,
        userId: user.id,
      },
      create: {
        ...u.employee,
        userId: user.id,
      },
    });
    employees[u.username] = emp;

    // Digital signature for officials
    if (u.certNumber) {
      const validUntil = new Date();
      validUntil.setFullYear(validUntil.getFullYear() + 2);

      await prisma.digitalSignature.upsert({
        where: { employeeId: emp.id },
        update: {
          certificateNumber: u.certNumber,
        },
        create: {
          employeeId: emp.id,
          certificateNumber: u.certNumber,
          issuer: 'Balai Sertifikasi Elektronik (BSrE) - Badan Siber dan Sandi Negara',
          validUntil,
          isActive: true,
        },
      });
    }
  }
  console.log('Users, employees, and digital signatures created/updated.');

  // Set heads in departments & rooms
  await prisma.department.update({
    where: { code: 'PAJAK_DAERAH' },
    data: { headNip: employees['kabid'].nip },
  });

  await prisma.room.update({
    where: { code: 'SEKSI_PENDATAAN' },
    data: { headNip: employees['karuangan'].nip },
  });

  // 8. Sample Letter Requests in various lifecycle stages
  // Request 1: FULLY APPROVED & ISSUED with PDF and QR Code (Historical 2025)
  const approvedReq = await prisma.letterRequest.upsert({
    where: { requestNumber: 'REQ-202611-001' },
    update: {
      startDate: new Date('2025-11-20'),
      endDate: new Date('2025-11-23'),
    },
    create: {
      requestNumber: 'REQ-202611-001',
      employeeId: employees['pegawai'].id,
      letterTypeId: letterTypes['CUTI'].id,
      workflowId: workflow.id,
      startDate: new Date('2025-11-20'),
      endDate: new Date('2025-11-23'),
      durationDays: 4,
      reason: 'Mengambil hak Cuti Tahunan untuk menghadiri urusan keluarga penting di Bandar Lampung.',
      destination: 'Bandar Lampung',
      attachmentUrl: '/uploads/sample_cuti.pdf',
      attachmentName: 'surat_permohonan_cuti.pdf',
      status: 'DISETUJUI',
      currentStep: 4,
    },
  });

  // Approvals for Request 1
  await prisma.approval.upsert({
    where: {
      letterRequestId_stepOrder: {
        letterRequestId: approvedReq.id,
        stepOrder: 1,
      },
    },
    update: {},
    create: {
      letterRequestId: approvedReq.id,
      approverId: employees['karuangan'].id,
      stepOrder: 1,
      roleCode: 'KEPALA_RUANGAN',
      status: 'APPROVED',
      notes: 'Dokumen lengkap, beban kerja ruangan telah dikoordinasikan. Disetujui.',
      signatureHash: crypto.createHash('sha256').update(approvedReq.id + 'step1' + Date.now()).digest('hex'),
      signedAt: new Date(Date.now() - 3600 * 1000 * 48),
    },
  });

  await prisma.approval.upsert({
    where: {
      letterRequestId_stepOrder: {
        letterRequestId: approvedReq.id,
        stepOrder: 2,
      },
    },
    update: {},
    create: {
      letterRequestId: approvedReq.id,
      approverId: employees['kabid'].id,
      stepOrder: 2,
      roleCode: 'KEPALA_BIDANG',
      status: 'APPROVED',
      notes: 'Telah ditelaah dan memenuhi persyaratan ketentuan cuti pegawai. Diteruskan ke Kepala Badan.',
      signatureHash: crypto.createHash('sha256').update(approvedReq.id + 'step2' + Date.now()).digest('hex'),
      signedAt: new Date(Date.now() - 3600 * 1000 * 24),
    },
  });

  await prisma.approval.upsert({
    where: {
      letterRequestId_stepOrder: {
        letterRequestId: approvedReq.id,
        stepOrder: 3,
      },
    },
    update: {},
    create: {
      letterRequestId: approvedReq.id,
      approverId: employees['kaban'].id,
      stepOrder: 3,
      roleCode: 'KEPALA_BADAN',
      status: 'APPROVED',
      notes: 'Persetujuan akhir diberikan. Terbitkan surat izin cuti resmi.',
      signatureHash: crypto.createHash('sha256').update(approvedReq.id + 'step3' + Date.now()).digest('hex'),
      signedAt: new Date(Date.now() - 3600 * 1000 * 4),
    },
  });

  // Letter Document for Request 1
  const docHash = crypto.createHash('sha256').update('800/014/V.03/2026' + approvedReq.id).digest('hex');
  const doc1 = await prisma.letterDocument.upsert({
    where: { letterRequestId: approvedReq.id },
    update: {},
    create: {
      letterRequestId: approvedReq.id,
      documentNumber: '800/014/V.03/2026',
      issueDate: new Date(),
      documentHash: docHash,
      status: 'ISSUED',
      generatedByNip: employees['kaban'].nip,
      generatedByName: employees['kaban'].name,
      downloadCount: 3,
    },
  });

  const verificationCode = crypto.randomBytes(16).toString('hex');
  const verifyUrl = `http://localhost:3000/verifikasi/${verificationCode}`;
  await prisma.documentVerification.upsert({
    where: { documentId: doc1.id },
    update: {},
    create: {
      documentId: doc1.id,
      verificationCode,
      verificationUrl: verifyUrl,
      qrCodeDataUrl: `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(verifyUrl)}`,
      verifiedCount: 5,
      lastVerifiedAt: new Date(),
    },
  });

  // Request 2: MENUNGGU PERSETUJUAN KEPALA BADAN (Step 3)
  const req2 = await prisma.letterRequest.upsert({
    where: { requestNumber: 'REQ-202611-002' },
    update: {},
    create: {
      requestNumber: 'REQ-202611-002',
      employeeId: employees['pegawai2'].id,
      letterTypeId: letterTypes['PERJALANAN_DINAS'].id,
      workflowId: workflow.id,
      startDate: new Date('2026-11-25'),
      endDate: new Date('2026-11-27'),
      durationDays: 3,
      reason: 'Koordinasi teknis integrasi sistem Samsat Digital dengan Korlantas Polri di Jakarta Pusat.',
      destination: 'Kantor Korlantas Polri, Jl. MT Haryono No. 37, Jakarta',
      activityName: 'Rapat Koordinasi Samsat Nasional 2026',
      attachmentUrl: '/uploads/undangan_rakor.pdf',
      attachmentName: 'surat_undangan_korlantas.pdf',
      status: 'MENUNGGU_KEPALA_BADAN',
      currentStep: 3,
    },
  });

  await prisma.approval.upsert({
    where: { letterRequestId_stepOrder: { letterRequestId: req2.id, stepOrder: 1 } },
    update: {},
    create: {
      letterRequestId: req2.id,
      approverId: employees['karuangan'].id,
      stepOrder: 1,
      roleCode: 'KEPALA_RUANGAN',
      status: 'APPROVED',
      notes: 'Disetujui. Surat undangan dan jadwal kegiatan sesuai agenda dinas.',
      signedAt: new Date(Date.now() - 3600 * 1000 * 12),
    },
  });

  await prisma.approval.upsert({
    where: { letterRequestId_stepOrder: { letterRequestId: req2.id, stepOrder: 2 } },
    update: {},
    create: {
      letterRequestId: req2.id,
      approverId: employees['kabid'].id,
      stepOrder: 2,
      roleCode: 'KEPALA_BIDANG',
      status: 'APPROVED',
      notes: 'Sangat penting untuk percepatan Samsat Digital Bapenda Lampung. Diteruskan ke Kaban.',
      signedAt: new Date(Date.now() - 3600 * 1000 * 6),
    },
  });

  // Request 3: MENUNGGU PERSETUJUAN KEPALA BIDANG (Step 2)
  const req3 = await prisma.letterRequest.upsert({
    where: { requestNumber: 'REQ-202611-003' },
    update: {},
    create: {
      requestNumber: 'REQ-202611-003',
      employeeId: employees['pegawai'].id,
      letterTypeId: letterTypes['MENGIKUTI_KEGIATAN'].id,
      workflowId: workflow.id,
      startDate: new Date('2026-11-28'),
      endDate: new Date('2026-11-29'),
      durationDays: 2,
      reason: 'Mengikuti Bimbingan Teknis Keamanan Siber dan Perlindungan Data Transaksi Pendapatan Daerah.',
      destination: 'Hotel Novotel Bandar Lampung',
      activityName: 'Bimtek Cyber Security BSSN & Diskominfo Lampung',
      attachmentUrl: '/uploads/bimtek.pdf',
      attachmentName: 'undangan_bimtek_bssn.pdf',
      status: 'MENUNGGU_KEPALA_BIDANG',
      currentStep: 2,
    },
  });

  await prisma.approval.upsert({
    where: { letterRequestId_stepOrder: { letterRequestId: req3.id, stepOrder: 1 } },
    update: {},
    create: {
      letterRequestId: req3.id,
      approverId: employees['karuangan'].id,
      stepOrder: 1,
      roleCode: 'KEPALA_RUANGAN',
      status: 'APPROVED',
      notes: 'Bimtek relevan dengan tugas pengamanan server pajak Bapenda. Disetujui.',
      signedAt: new Date(Date.now() - 3600 * 1000 * 8),
    },
  });

  // Request 4: MENUNGGU PERSETUJUAN KEPALA RUANGAN (Step 1)
  await prisma.letterRequest.upsert({
    where: { requestNumber: 'REQ-202611-004' },
    update: {},
    create: {
      requestNumber: 'REQ-202611-004',
      employeeId: employees['pegawai2'].id,
      letterTypeId: letterTypes['KELUAR_KANTOR'].id,
      workflowId: workflow.id,
      startDate: new Date('2026-11-18T13:00:00'),
      endDate: new Date('2026-11-18T16:00:00'),
      durationDays: 1,
      reason: 'Koordinasi pencetakan form SSPD dan Surat Ketetapan Pajak Daerah ke UPTD Samsat Rajabasa.',
      destination: 'UPTD Samsat Rajabasa, Bandar Lampung',
      status: 'MENUNGGU_KEPALA_RUANGAN',
      currentStep: 1,
    },
  });

  // Request 5: PERLU REVISI (Dari Kepala Ruangan)
  await prisma.letterRequest.upsert({
    where: { requestNumber: 'REQ-202611-005' },
    update: {},
    create: {
      requestNumber: 'REQ-202611-005',
      employeeId: employees['pegawai'].id,
      letterTypeId: letterTypes['TIDAK_MASUK'].id,
      workflowId: workflow.id,
      startDate: new Date('2026-11-16'),
      endDate: new Date('2026-11-17'),
      durationDays: 2,
      reason: 'Sakit demam dan flu berat.',
      status: 'PERLU_REVISI',
      currentStep: 1,
      revisionNotes: 'Mohon lampirkan surat keterangan istirahat dari dokter atau klinik resmi agar dapat diproses.',
    },
  });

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

  // 10. Audit Logs
  const auditEntries = [
    {
      userId: employees['pegawai'].userId,
      employeeId: employees['pegawai'].id,
      action: 'SUBMIT_REQUEST',
      entity: 'LetterRequest',
      entityId: approvedReq.id,
      details: JSON.stringify({ requestNumber: 'REQ-202611-001', type: 'CUTI', duration: 4 }),
      ipAddress: '127.0.0.1',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)',
    },
    {
      userId: employees['karuangan'].userId,
      employeeId: employees['karuangan'].id,
      action: 'APPROVE_LEVEL_1',
      entity: 'Approval',
      entityId: approvedReq.id,
      details: JSON.stringify({ role: 'KEPALA_RUANGAN', step: 1, decision: 'APPROVED' }),
      ipAddress: '127.0.0.1',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)',
    },
    {
      userId: employees['kabid'].userId,
      employeeId: employees['kabid'].id,
      action: 'APPROVE_LEVEL_2',
      entity: 'Approval',
      entityId: approvedReq.id,
      details: JSON.stringify({ role: 'KEPALA_BIDANG', step: 2, decision: 'APPROVED' }),
      ipAddress: '127.0.0.1',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)',
    },
    {
      userId: employees['kaban'].userId,
      employeeId: employees['kaban'].id,
      action: 'APPROVE_FINAL',
      entity: 'Approval',
      entityId: approvedReq.id,
      details: JSON.stringify({ role: 'KEPALA_BADAN', step: 3, decision: 'APPROVED_AND_ISSUED' }),
      ipAddress: '127.0.0.1',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)',
    },
    {
      userId: employees['kaban'].userId,
      employeeId: employees['kaban'].id,
      action: 'ISSUE_DOCUMENT',
      entity: 'LetterDocument',
      entityId: doc1.id,
      details: JSON.stringify({ documentNumber: '800/014/V.03/2026', hash: docHash }),
      ipAddress: '127.0.0.1',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)',
    },
  ];

  for (const a of auditEntries) {
    await prisma.auditLog.create({
      data: a,
    });
  }

  console.log('Database seeded successfully with realistic BAPENDA Lampung data!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

