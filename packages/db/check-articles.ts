import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function check() {
  const articles = await prisma.rawArticle.findMany({
    select: { source: true, title_hash: true }
  });
  console.log(`Total raw articles: ${articles.length}`);
  const sources = new Set(articles.map(a => a.source));
  console.log('Sources:', Array.from(sources));
  process.exit(0);
}
check();
