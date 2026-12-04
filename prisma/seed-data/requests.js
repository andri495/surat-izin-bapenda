const crypto = require('crypto');

async function seedRequests(prisma, { employees, letterTypes, workflow }) {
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

  return { approvedReq, doc1, docHash };
}

module.exports = seedRequests;
