import { prisma } from 'db';
import { Agent2InfoExtraction } from './Agent2InfoExtraction.js';
import { StartupCandidate } from './types.js';

export class AgentACompanyResolver {
  private agent2: Agent2InfoExtraction;

  constructor() {
    this.agent2 = new Agent2InfoExtraction();
  }

  async run(candidate: StartupCandidate): Promise<void> {
    console.log(`[AgentA] Running extraction for article ${candidate.rawArticleId}`);
    
    // 1. Extract base info using Agent 2
    const extractedInfo = await this.agent2.run(candidate);

    if (!extractedInfo.startupName) {
      console.warn(`[AgentA] No startup name extracted for article ${candidate.rawArticleId}. Aborting.`);
      return;
    }

    const normalizedName = extractedInfo.startupName.toLowerCase().trim();

    // 2. Try to resolve the company
    let startup = await prisma.startup.findFirst({
      where: {
        OR: [
          { name: { equals: extractedInfo.startupName, mode: 'insensitive' } },
          { CompanyAlias: { some: { alias: normalizedName } } }
        ]
      }
    });

    if (startup) {
      console.log(`[AgentA] Resolved existing company: ${startup.name} (ID: ${startup.id})`);
      // Optionally update some basic info if it was missing
      if (!startup.website && extractedInfo.website) {
        startup = await prisma.startup.update({
          where: { id: startup.id },
          data: { website: extractedInfo.website }
        });
      }
    } else {
      console.log(`[AgentA] Company not found. Creating new entity for: ${extractedInfo.startupName}`);
      startup = await prisma.startup.create({
        data: {
          name: extractedInfo.startupName,
          industry: extractedInfo.industry,
          description: extractedInfo.oneLineDescription,
          problem: extractedInfo.problemSolved,
          hq: extractedInfo.headquarters,
          website: extractedInfo.website,
          tech_stack: extractedInfo.techStack || [],
        }
      });

      // Add alias
      await prisma.companyAlias.create({
        data: {
          startup_id: startup.id,
          alias: normalizedName
        }
      });
    }

    // 3. Always insert the funding round event (since the article was a funding event)
    await prisma.fundingRound.create({
      data: {
        startup_id: startup.id,
        stage: extractedInfo.fundingStage,
        amount_raw: extractedInfo.amountRaised,
        currency: extractedInfo.currency,
        amount_usd: extractedInfo.amountUsd,
        announced_date: extractedInfo.announcedDate ? new Date(extractedInfo.announcedDate) : null,
        source_url: extractedInfo.sourceUrl,
      }
    });

    // 4. Dispatch next phase jobs concurrently
    const basePayload = { startupId: startup.id, extractedInfo };
    
    console.log(`[AgentA] Queueing downstream tasks for ${startup.name}`);
    await prisma.jobQueue.createMany({
      data: [
        { type: 'WEBSITE_INTEL', payload_json: basePayload as any },
        { type: 'TECH_VERIFICATION', payload_json: basePayload as any },
        { type: 'HIRING_VERIFICATION', payload_json: basePayload as any },
        { type: 'EMPLOYEE_GROWTH', payload_json: basePayload as any },
        { type: 'FOUNDER_INTEL', payload_json: basePayload as any },
        { type: 'INVESTOR_INTEL', payload_json: basePayload as any }
      ]
    });
  }
}
