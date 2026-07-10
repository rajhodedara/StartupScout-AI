import { prisma } from 'db';
import { StartupCandidate } from '../agents/types.js';
import { Agent1FundingDetection } from '../agents/Agent1FundingDetection.js';
import { Agent2InfoExtraction } from '../agents/Agent2InfoExtraction.js';
import { Agent3DeepResearch } from '../agents/Agent3DeepResearch.js';
import { Agent4HiringIntelligence } from '../agents/Agent4HiringIntelligence.js';
import { Agent5ContactDiscovery } from '../agents/Agent5ContactDiscovery.js';
import { Agent6Scoring } from '../agents/Agent6Scoring.js';
import { Agent7Outreach } from '../agents/Agent7Outreach.js';
import { buildFounderSearchUrl, buildCompanyLinkedinUrl } from '../utils/founderSearch.js';
import { setTimeout } from 'timers/promises';

export class PipelineOrchestrator {
  private agent1: Agent1FundingDetection;
  private agent2: Agent2InfoExtraction;
  private agent3: Agent3DeepResearch;
  private agent4: Agent4HiringIntelligence;
  private agent5: Agent5ContactDiscovery;
  private agent6: Agent6Scoring;
  private agent7: Agent7Outreach;

  constructor() {
    this.agent1 = new Agent1FundingDetection();
    this.agent2 = new Agent2InfoExtraction();
    this.agent3 = new Agent3DeepResearch();
    this.agent4 = new Agent4HiringIntelligence();
    this.agent5 = new Agent5ContactDiscovery();
    this.agent6 = new Agent6Scoring();
    this.agent7 = new Agent7Outreach();
  }

  async processArticle(rawArticleId: string, url: string, content: string) {
    let candidate: StartupCandidate = {
      rawArticleId,
      sourceUrl: url,
      articleContent: content
    };

    try {
      console.log(`[Pipeline] Running Agent 1 for article ${rawArticleId}`);
      candidate = await this.agent1.run(candidate);

      if (!candidate.isFunding) {
        console.log(`[Pipeline] Article ${rawArticleId} rejected by Agent 1. Reason: ${candidate.reasoningFunding}`);
        return;
      }

      console.log(`[Pipeline] Running Agent 2 for article ${rawArticleId}`);
      candidate = await this.agent2.run(candidate);
      await setTimeout(2000);

      console.log(`[Pipeline] Running Agent 3 (Research) for ${candidate.startupName}`);
      candidate = await this.agent3.run(candidate);
      await setTimeout(2000);

      console.log(`[Pipeline] Running Agent 4 (Hiring Intelligence) for ${candidate.startupName}`);
      candidate = await this.agent4.run(candidate);
      await setTimeout(2000);

      console.log(`[Pipeline] Running Agent 5 (Contact Discovery) for ${candidate.startupName}`);
      candidate = await this.agent5.run(candidate);
      await setTimeout(2000);

      console.log(`[Pipeline] Running Agent 6 (Scoring) for ${candidate.startupName}`);
      candidate = await this.agent6.run(candidate);
      await setTimeout(2000);

      console.log(`[Pipeline] Running Agent 7 (Outreach) for ${candidate.startupName}`);
      candidate = await this.agent7.run(candidate);

      // Attach founder discovery URLs — pure string construction, no network calls
      candidate.founderSearchUrl = buildFounderSearchUrl(candidate.startupName!);
      candidate.companyLinkedinUrl = buildCompanyLinkedinUrl(candidate.startupName!);
      console.log(`[Pipeline] Founder search URL for ${candidate.startupName}: ${candidate.founderSearchUrl}`);
    } catch (e) {
      console.error(`[Pipeline] Error during pipeline execution for ${rawArticleId}:`, e);
    }

    if (candidate.startupName) {
      console.log(`[Pipeline] Storing data for ${candidate.startupName}`);
      try {
        await this.persistToDb(candidate);
      } catch (e) {
        console.error(`[Pipeline] Error persisting data for ${candidate.startupName}:`, e);
      }
    } else {
      console.log(`[Pipeline] Article ${rawArticleId} failed before basic info could be extracted.`);
    }
  }

  private async persistToDb(candidate: StartupCandidate) {
    if (!candidate.startupName) return;

    const startup = await prisma.startup.create({
      data: {
        name: candidate.startupName,
        industry: candidate.industry,
        description: candidate.oneLineDescription,
        problem: candidate.problemSolved,
        hq: candidate.headquarters,
        website: candidate.website,
        tech_stack: candidate.techStack || [],
        founder_search_url: candidate.founderSearchUrl || null,
        company_linkedin_url: candidate.companyLinkedinUrl || null,
      }
    });

    await prisma.fundingRound.create({
      data: {
        startup_id: startup.id,
        stage: candidate.fundingStage,
        amount_raw: candidate.amountRaised,
        currency: candidate.currency,
        amount_usd: candidate.amountUsd,
        announced_date: candidate.announcedDate ? new Date(candidate.announcedDate) : null,
        source_url: candidate.sourceUrl,
      }
    });

    if (candidate.hiringIntentScore !== undefined) {
      await prisma.hiringSignal.create({
        data: {
          startup_id: startup.id,
          status: candidate.hiringStatus || "Unknown",
          probability: candidate.hiringIntentScore,
          signals_json: candidate.hiringSignals || []
        }
      });
    }

    if (candidate.opportunityScore !== undefined) {
      await prisma.opportunityScore.create({
        data: {
          startup_id: startup.id,
          total: candidate.opportunityScore,
          breakdown_json: candidate.opportunityBreakdown || {}
        }
      });
    }

    if (candidate.contacts && candidate.contacts.length > 0) {
      for (const contact of candidate.contacts) {
        const dbContact = await prisma.contact.create({
          data: {
            startup_id: startup.id,
            name: contact.name,
            role: contact.role,
            linkedin_url: contact.linkedin,
            public_email: contact.email
          }
        });

        const draft = candidate.outreachDrafts?.find(d => d.contactId === contact.id);
        if (draft) {
          await prisma.outreachDraft.create({
            data: {
              startup_id: startup.id,
              contact_id: dbContact.id,
              type: draft.type,
              body: draft.body
            }
          });
        }
      }
    }
  }
}
