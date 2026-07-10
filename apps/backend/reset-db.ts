import 'dotenv/config';
import { prisma } from 'db';

async function reset() {
  await prisma.rawArticle.deleteMany();
  await prisma.startup.deleteMany();
  console.log('Database reset complete.');
}
reset();
