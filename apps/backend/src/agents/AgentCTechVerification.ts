import { prisma } from 'db';

export class AgentCTechVerification {
  async run(payload: any): Promise<void> {
    const { startupId } = payload;
    const startup = await prisma.startup.findUnique({ where: { id: startupId } });
    if (!startup || !startup.website) return;

    console.log(`[AgentC] Verifying tech stack for ${startup.name}`);
    
    // Non-LLM Regex based verification (e.g. Wappalyzer logic mapping script tags to technologies)
    // const html = await fetch(startup.website).then(res => res.text());
    // if (html.includes('_next/static')) -> Next.js
    
    await prisma.technologyEvidence.create({
      data: {
        startup_id: startupId,
        technology: 'Next.js (Predicted)',
        confidence: 0.8,
        source: 'HTML_META',
        evidence: 'Simulated Regex match'
      }
    });
  }
}
