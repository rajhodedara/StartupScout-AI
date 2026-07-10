/**
 * Backfill script: generates founder_search_url and company_linkedin_url for
 * all existing Startup records that don't have them yet.
 *
 * Run once after the migration:
 *   pnpm exec tsx backfill-founder-urls.ts
 */
import 'dotenv/config';
import { prisma } from '../../packages/db/index.ts';
import { buildFounderSearchUrl, buildCompanyLinkedinUrl } from './src/utils/founderSearch.ts';

async function main() {
  const startups = await prisma.startup.findMany({
    where: {
      OR: [
        { founder_search_url: null },
        { company_linkedin_url: null },
      ]
    },
    select: { id: true, name: true }
  });

  console.log(`Found ${startups.length} startup(s) missing founder URLs. Backfilling...`);

  for (const startup of startups) {
    const founder_search_url = buildFounderSearchUrl(startup.name);
    const company_linkedin_url = buildCompanyLinkedinUrl(startup.name);
    await prisma.startup.update({
      where: { id: startup.id },
      data: { founder_search_url, company_linkedin_url }
    });
    console.log(`  ✓ ${startup.name}`);
  }

  console.log('\nBackfill complete.');
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
