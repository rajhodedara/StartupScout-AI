import { PrismaClient } from '@prisma/client';
import 'dotenv/config';
const prisma = new PrismaClient();

async function seed() {
  const startup = await prisma.startup.create({
    data: {
      name: "NeoHealth AI",
      industry: "HealthTech",
      description: "AI-powered diagnostic tools for early disease detection.",
      problem: "Late detection of treatable diseases.",
      hq: "San Francisco, CA",
      website: "https://neohealth-ai.mock",
      tech_stack: ["TypeScript", "Python", "TensorFlow", "React"]
    }
  });

  await prisma.fundingRound.create({
    data: {
      startup_id: startup.id,
      stage: "Series A",
      amount_raw: "$12M",
      currency: "USD",
      amount_usd: 12000000,
      announced_date: new Date(),
      source_url: "https://neohealth.mock/news"
    }
  });

  await prisma.hiringSignal.create({
    data: {
      startup_id: startup.id,
      status: "Actively Hiring",
      probability: 0.95,
      signals_json: ["Recent funding", "Open engineering roles on website"]
    }
  });

  const startup2 = await prisma.startup.create({
    data: {
      name: "CyberShield.dev",
      industry: "Cybersecurity",
      description: "Next-gen zero-trust network infrastructure for remote teams.",
      problem: "Vulnerable VPN setups for distributed workforces.",
      hq: "London, UK",
      website: "https://cybershield.mock",
      tech_stack: ["Go", "Rust", "Next.js", "PostgreSQL"]
    }
  });

  await prisma.fundingRound.create({
    data: {
      startup_id: startup2.id,
      stage: "Seed",
      amount_raw: "$4M",
      currency: "USD",
      amount_usd: 4000000,
      announced_date: new Date(),
      source_url: "https://cybershield.mock/news"
    }
  });

  await prisma.hiringSignal.create({
    data: {
      startup_id: startup2.id,
      status: "Hiring Growth",
      probability: 0.8,
      signals_json: ["Expanded engineering team recently"]
    }
  });

  console.log("Mock data seeded successfully.");
  process.exit(0);
}

seed().catch(e => {
  console.error(e);
  process.exit(1);
});
