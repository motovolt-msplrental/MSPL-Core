import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.info('🌱 Seeding database...');

  const hashedPassword = await bcrypt.hash('password123', 12);

  // Create sample users
  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'admin@mspl-core.dev' },
      update: {},
      create: {
        email: 'admin@mspl-core.dev',
        name: 'Admin User',
        password: hashedPassword,
        role: Role.ADMIN,
      },
    }),
    prisma.user.upsert({
      where: { email: 'user1@mspl-core.dev' },
      update: {},
      create: {
        email: 'user1@mspl-core.dev',
        name: 'User One',
        password: hashedPassword,
        role: Role.USER,
      },
    }),
    prisma.user.upsert({
      where: { email: 'user2@mspl-core.dev' },
      update: {},
      create: {
        email: 'user2@mspl-core.dev',
        name: 'User Two',
        password: hashedPassword,
        role: Role.USER,
      },
    }),
  ]);

  console.info(`✅ Seeded ${users.length} users`);
  console.info('ℹ️  All seed users share the password: password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
