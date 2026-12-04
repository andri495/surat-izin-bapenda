const bcrypt = require('bcryptjs');

async function seedUsers(prisma, { roles, departments, rooms }) {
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
        name: 'Saipul, S.Sos., M.I.P',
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
      email: 'kabid.ti@lampungprov.go.id',
      passwordHash: defaultPassword,
      roleId: roles['KEPALA_BIDANG'].id,
      employee: {
        nip: '197608122002121003',
        name: 'Dra. Dina Prawitarini',
        gender: 'P',
        rank: 'Pembina Tingkat I (IV/b)',
        position: 'Kepala Bidang Teknologi Informasi',
        phone: '081373112233',
        email: 'kabid.ti@lampungprov.go.id',
        departmentId: departments['PAJAK_DAERAH'].id,
        roomId: null,
      },
      certNumber: 'BSRE-BAPENDA-KABID-002',
    },
    {
      username: 'karuangan',
      email: 'kasi.puji@lampungprov.go.id',
      passwordHash: defaultPassword,
      roleId: roles['KEPALA_RUANGAN'].id,
      employee: {
        nip: '198104192006042005',
        name: 'Puji Lestari, S.Pd., M.M.',
        gender: 'P',
        rank: 'Penata Tingkat I (III/d)',
        position: 'Kepala Seksi',
        phone: '081279223344',
        email: 'kasi.puji@lampungprov.go.id',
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

  return { employees };
}

module.exports = seedUsers;
