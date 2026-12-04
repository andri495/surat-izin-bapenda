async function seedAuditLogs(prisma, { employees, approvedReq, doc1, docHash }) {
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
}

module.exports = seedAuditLogs;
