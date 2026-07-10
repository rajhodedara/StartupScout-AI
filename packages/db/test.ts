import 'dotenv/config';
import { prisma } from './index.js';

async function test() {
  const rawArticles = await prisma.rawArticle.count();
  const startups = await prisma.startup.count();
  console.log(`Raw Articles: ${rawArticles}`);
  console.log(`Startups: ${startups}`);
}
test();
