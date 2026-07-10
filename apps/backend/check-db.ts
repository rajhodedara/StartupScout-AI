import 'dotenv/config';
import { prisma } from 'db';

async function check() {
  const allStartups = await prisma.startup.findMany();
  for (const s of allStartups) {
    console.log(`- ${s.name}`);
  }
}
check();
