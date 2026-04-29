const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');

const prisma = new PrismaClient();

async function main() {
  const username = 'ahmed';
  const plainPassword = 'admin@123@tank';
  const hashedPassword = crypto.createHash('sha256').update(plainPassword).digest('hex');

  await prisma.user.upsert({
    where: { username },
    update: {
      password: hashedPassword,
    },
    create: {
      username,
      password: hashedPassword,
    },
  });

  console.log('✅ Default user created/updated successfully in the database.');
}

main()
  .catch((e) => {
    console.error('Failed to seed database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
