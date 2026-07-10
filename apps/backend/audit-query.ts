import 'dotenv/config';
import { prisma } from '../../packages/db/index.ts';

async function main() {
  console.log('\n=== DATABASE AUDIT QUERY ===\n');
  
  const rawCount = await prisma.rawArticle.count();
  console.log('Raw articles in DB:', rawCount);
  
  const startupCount = await prisma.startup.count();
  console.log('Startups in DB:', startupCount);
  
  const startups = await prisma.startup.findMany({
    include: {
      FundingRound: true,
      HiringSignal: true,
      OpportunityScore: true,
      Contact: { include: { OutreachDraft: true } }
    },
    orderBy: { created_at: 'desc' },
    take: 10
  });

  console.log('\n--- STARTUP RECORDS ---');
  startups.forEach((s, i) => {
    const score = s.OpportunityScore[0]?.total;
    const funding = s.FundingRound[0];
    const hiring = s.HiringSignal[0];
    const contacts = s.Contact;
    const drafts = contacts.flatMap(c => c.OutreachDraft);

    console.log(`\n[${i+1}] ${s.name}`);
    console.log(`  Industry: ${s.industry ?? 'NULL'}`);
    console.log(`  Description: ${s.description ? s.description.slice(0,80)+'...' : 'NULL'}`);
    console.log(`  Tech stack: ${s.tech_stack.length > 0 ? s.tech_stack.join(', ') : 'EMPTY'}`);
    console.log(`  HQ: ${s.hq ?? 'NULL'} | Website: ${s.website ?? 'NULL'}`);
    console.log(`  OpportunityScore: ${score ?? 'MISSING'}`);
    console.log(`  Funding: ${funding ? `${funding.stage} / ${funding.amount_raw} / $${funding.amount_usd}` : 'MISSING'}`);
    console.log(`  HiringSignal: ${hiring ? `${hiring.status} (prob=${hiring.probability})` : 'MISSING'}`);
    console.log(`  Contacts: ${contacts.length} | OutreachDrafts: ${drafts.length}`);
    contacts.forEach(c => {
      const d = c.OutreachDraft[0];
      console.log(`    Contact: ${c.name} (${c.role}) email=${c.public_email ?? 'null'}`);
      if (d) console.log(`    Draft: ${d.body.slice(0, 100)}...`);
    });
  });

  // Score distribution check
  const scores = await prisma.opportunityScore.findMany({ select: { total: true } });
  if (scores.length > 0) {
    const vals = scores.map(s => s.total);
    console.log('\n--- SCORE DISTRIBUTION ---');
    console.log(`Count: ${vals.length}, Min: ${Math.min(...vals)}, Max: ${Math.max(...vals)}, Avg: ${(vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(1)}`);
    console.log('Values:', vals.slice(0,20).join(', '));
    const allSame = vals.every(v => v === vals[0]);
    console.log('All same value?', allSame, '(DEGENERATE SCORE BUG)');
  }

  await prisma.$disconnect();
}

main().catch(console.error);
