const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');
const prisma = new PrismaClient();

async function seedSIASNDemo() {
  console.log('Menyiapkan data perizinan sah Kepala Badan untuk demonstrasi input SIASN...');

  // 1. Get employees
  const rian = await prisma.employee.findUnique({ where: { nip: '199403152020121004' } });
  const nurul = await prisma.employee.findUnique({ where: { nip: '199710202022032008' } });
  const kaban = await prisma.employee.findUnique({ where: { nip: '197205141998031002' } });

  const cutiType = await prisma.letterType.findUnique({ where: { code: 'CUTI' } });
  const sakitType = await prisma.letterType.findUnique({ where: { code: 'SAKIT' } });
  const workflow = await prisma.approvalWorkflow.findFirst({ where: { isActive: true } });

  if (!rian || !nurul || !kaban || !cutiType || !sakitType || !workflow) {
    console.log('Dependensi tidak lengkap untuk demo.');
    return;
  }

  // Request 1: Cuti Tahunan Rian Pratama (Belum diinput ke SIASN)
  const req1 = await prisma.letterRequest.upsert({
    where: { requestNumber: 'REQ-202611-001' },
    update: {
      status: 'DISETUJUI',
      currentStep: 4,
      siasnSynced: false,
      siasnRefNumber: null,
      siasnSyncedAt: null,
    },
    create: {
      requestNumber: 'REQ-202611-001',
      employeeId: rian.id,
      letterTypeId: cutiType.id,
      workflowId: workflow.id,
      startDate: new Date('2026-11-23'),
      endDate: new Date('2026-11-25'),
      durationDays: 3,
      reason: 'Mengambil hak Cuti Tahunan untuk keperluan urusan keluarga di Bandar Lampung.',
      destination: 'Bandar Lampung',
      status: 'DISETUJUI',
      currentStep: 4,
      siasnSynced: false,
    },
  });

  // Approval Kaban for Req 1
  await prisma.approval.upsert({
    where: {
      letterRequestId_stepOrder: {
        letterRequestId: req1.id,
        stepOrder: 3,
      },
    },
    update: {},
    create: {
      letterRequestId: req1.id,
      approverId: kaban.id,
      stepOrder: 3,
      roleCode: 'KEPALA_BADAN',
      status: 'APPROVED',
      notes: 'Disetujui penuh. Hak cuti tahunan pegawai diberikan sesuai ketentuan.',
      signatureHash: crypto.randomBytes(32).toString('hex'),
      signedAt: new Date(),
    },
  });

  // Document for Req 1
  const doc1 = await prisma.letterDocument.upsert({
    where: { letterRequestId: req1.id },
    update: {},
    create: {
      letterRequestId: req1.id,
      documentNumber: '800/142/V.03/2026',
      issueDate: new Date(),
      documentHash: crypto.randomBytes(32).toString('hex'),
      status: 'ISSUED',
      generatedByNip: kaban.nip,
      generatedByName: kaban.name,
      pdfPath: '/uploads/surat_cuti_800_142.pdf',
    },
  });

  await prisma.documentVerification.upsert({
    where: { documentId: doc1.id },
    update: {},
    create: {
      documentId: doc1.id,
      verificationCode: 'VRF-2026-BAP-001',
      verificationUrl: 'http://localhost:3000/verifikasi/VRF-2026-BAP-001',
      qrCodeDataUrl: 'data:image/png;base64,mockqr',
    },
  });

  // Request 2: Surat Izin Sakit Nurul Hidayah (Sudah diinput ke SIASN)
  const req2 = await prisma.letterRequest.upsert({
    where: { requestNumber: 'REQ-202611-002' },
    update: {
      status: 'DISETUJUI',
      currentStep: 4,
      siasnSynced: true,
      siasnRefNumber: 'USUL-BKN/2026/08942',
      siasnSyncedAt: new Date(),
      siasnOperatorNip: '199001012015011001',
      siasnNotes: 'Telah terverifikasi dan tercatat pada buku induk cuti BKN.',
    },
    create: {
      requestNumber: 'REQ-202611-002',
      employeeId: nurul.id,
      letterTypeId: sakitType.id,
      workflowId: workflow.id,
      startDate: new Date('2026-11-26'),
      endDate: new Date('2026-11-27'),
      durationDays: 2,
      reason: 'Izin tidak hadir bekerja karena sakit demam sesuai Surat Keterangan Dokter RSUD.',
      status: 'DISETUJUI',
      currentStep: 4,
      siasnSynced: true,
      siasnRefNumber: 'USUL-BKN/2026/08942',
      siasnSyncedAt: new Date(),
      siasnOperatorNip: '199001012015011001',
      siasnNotes: 'Telah terverifikasi dan tercatat pada buku induk cuti BKN.',
    },
  });

  await prisma.approval.upsert({
    where: {
      letterRequestId_stepOrder: {
        letterRequestId: req2.id,
        stepOrder: 3,
      },
    },
    update: {},
    create: {
      letterRequestId: req2.id,
      approverId: kaban.id,
      stepOrder: 3,
      roleCode: 'KEPALA_BADAN',
      status: 'APPROVED',
      notes: 'Disetujui. Semoga lekas sembuh.',
      signatureHash: crypto.randomBytes(32).toString('hex'),
      signedAt: new Date(),
    },
  });

  const doc2 = await prisma.letterDocument.upsert({
    where: { letterRequestId: req2.id },
    update: {},
    create: {
      letterRequestId: req2.id,
      documentNumber: '800/145/V.03/2026',
      issueDate: new Date(),
      documentHash: crypto.randomBytes(32).toString('hex'),
      status: 'ISSUED',
      generatedByNip: kaban.nip,
      generatedByName: kaban.name,
      pdfPath: '/uploads/surat_sakit_800_145.pdf',
    },
  });

  await prisma.documentVerification.upsert({
    where: { documentId: doc2.id },
    update: {},
    create: {
      documentId: doc2.id,
      verificationCode: 'VRF-2026-BAP-002',
      verificationUrl: 'http://localhost:3000/verifikasi/VRF-2026-BAP-002',
      qrCodeDataUrl: 'data:image/png;base64,mockqr',
    },
  });

  console.log('Data perizinan sah untuk demonstrasi SIASN/SSCASN siap!');
}

seedSIASNDemo()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
