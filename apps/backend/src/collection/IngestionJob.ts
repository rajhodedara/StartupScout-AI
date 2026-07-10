import crypto from 'crypto';
import { globalRegistry } from './registry.js';
import { prisma } from 'db';
import { Agent1FundingDetection } from '../agents/Agent1FundingDetection.js';

export class IngestionJob {
  private agent1: Agent1FundingDetection;

  constructor() {
    this.agent1 = new Agent1FundingDetection();
  }

  public async runCustom(source: any) {
    console.log(`[IngestionJob] Running custom ingestion for source: ${source.name}`);
    let totalAdded = 0;
    try {
      const articles = await source.fetch();
      for (const article of articles) {
        const titleDateStr = article.title + (article.published_at ? article.published_at.toISOString() : '');
        const titleHash = crypto.createHash('sha256').update(titleDateStr).digest('hex');

        const exists = await prisma.rawArticle.findFirst({
          where: { OR: [{ url: article.url }, { title_hash: titleHash }] }
        });

        if (!exists) {
          const rawEntry = await prisma.rawArticle.create({
            data: {
              source: article.source,
              url: article.url,
              title_hash: titleHash,
              published_at: article.published_at,
              content: article.content
            }
          });
          
          try {
            const candidate = await this.agent1.run({
              rawArticleId: rawEntry.id,
              sourceUrl: rawEntry.url,
              articleContent: rawEntry.content
            });

            if (candidate.isFunding) {
              console.log(`[IngestionJob] Article ${rawEntry.id} is funding event. Queueing COMPANY_RESOLUTION job.`);
              await prisma.jobQueue.create({
                data: { type: 'COMPANY_RESOLUTION', payload_json: candidate as any }
              });
            } else {
              console.log(`[IngestionJob] Article ${rawEntry.id} rejected by Agent 1. Reason: ${candidate.reasoningFunding}`);
            }
          } catch (error) {
            console.error(`[IngestionJob] Failed to process article ${rawEntry.id}:`, error);
          }
          totalAdded++;
        }
      }
      console.log(`Finished ${source.name}. Added ${totalAdded} new articles.`);
    } catch (e) {
      console.error(`[IngestionJob] Failed to fetch from custom source ${source.name}:`, e);
    }
  }

  public async run() {
    console.log('Starting ingestion job...');
    const sources = globalRegistry.getSources();
    for (const source of sources) {
      await this.runCustom(source);
    }
    console.log(`Ingestion job complete.`);
  }
}

