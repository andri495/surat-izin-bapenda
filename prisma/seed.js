const { PrismaClient } = require('@prisma/client');
const seedMasterData = require('./seed-data/master-data');
const seedUsers = require('./seed-data/users');
const seedRequests = require('./seed-data/requests');
const seedNotifications = require('./seed-data/notifications');
const seedAuditLogs = require('./seed-data/audit-logs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding SIPERIZIN BAPENDA database...');

  const masterData = await seedMasterData(prisma);
  const userData = await seedUsers(prisma, { ...masterData });
  const requestData = await seedRequests(prisma, {
    employees: userData.employees,
    letterTypes: masterData.letterTypes,
    workflow: masterData.workflow,
  });

  await seedNotifications(prisma, userData);
  await seedAuditLogs(prisma, {
    ...userData,
    ...requestData,
  });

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
