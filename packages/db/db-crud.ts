import { prisma } from './index.ts';

async function main() {
  try {
    console.log('--- DB CRUD TEST ---');
    // 1. Create
    const startup = await prisma.startup.create({
      data: {
        name: 'Test QA Startup',
        industry: 'Software Testing',
        description: 'A startup created for QA testing.'
      }
    });
    console.log(`[CREATE] Inserted startup: ${startup.id}`);

    // 2. Read
    const readStartup = await prisma.startup.findUnique({
      where: { id: startup.id }
    });
    console.log(`[READ] Found startup: ${readStartup?.name}`);

    // 3. Update
    const updatedStartup = await prisma.startup.update({
      where: { id: startup.id },
      data: { industry: 'Quality Assurance' }
    });
    console.log(`[UPDATE] Updated industry to: ${updatedStartup.industry}`);

    // 4. Delete
    await prisma.startup.delete({
      where: { id: startup.id }
    });
    console.log(`[DELETE] Deleted startup: ${startup.id}`);
    console.log('--- DB CRUD TEST SUCCESS ---');
    process.exit(0);
  } catch (err) {
    console.error('CRUD failed', err);
    process.exit(1);
  }
}

main();
