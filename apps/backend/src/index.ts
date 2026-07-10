import 'dotenv/config';
console.log("PRISMA_CLIENT_ENGINE_TYPE:", process.env.PRISMA_CLIENT_ENGINE_TYPE);
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { globalRegistry } from './collection/registry.js';
import { RSSFetcher } from './collection/fetchers/RSSFetcher.js';
import { IngestionJob } from './collection/IngestionJob.js';
import { NotificationService } from './services/NotificationService.js';
import { searchLinkedInProfile } from './services/ContactDiscoveryService.js';
import { prisma } from 'db';
import { JobWorker } from './queue/JobWorker.js';
import cron from 'node-cron';

export const fastify = Fastify({ logger: true });
fastify.register(cors);

// Register sources
globalRegistry.register(new RSSFetcher('Entrackr', 'https://entrackr.com/rss'));
globalRegistry.register(new RSSFetcher('Inc42', 'https://inc42.com/feed/'));
globalRegistry.register(new RSSFetcher('YourStory', 'https://yourstory.com/feed'));

fastify.post('/api/run-pipeline', async (request: any, reply) => {
  const { rssUrl } = request.body || {};
  if (rssUrl) {
    console.log(`[API] Received custom RSS URL: ${rssUrl}`);
    // Register it temporarily or run directly
    const customSource = new RSSFetcher('Custom Feed', rssUrl);
    const job = new IngestionJob();
    job.runCustom(customSource).catch(err => fastify.log.error(err));
  } else {
    const job = new IngestionJob();
    job.run().catch(err => fastify.log.error(err));
  }
  return { success: true, message: 'Pipeline started in background.' };
});

fastify.get('/api/queue/status', async (request, reply) => {
  const pending = await prisma.jobQueue.count({ where: { status: 'PENDING' } });
  const processing = await prisma.jobQueue.count({ where: { status: 'PROCESSING' } });
  const completed = await prisma.jobQueue.count({ where: { status: 'COMPLETED' },  });
  const failed = await prisma.jobQueue.count({ where: { status: 'FAILED' } });
  
  return { pending, processing, completed, failed };
});


fastify.post('/api/startups/:id/find-contact', async (request: any, reply) => {
  const { id } = request.params;
  const startup = await prisma.startup.findUnique({
    where: { id },
    include: { Contact: true }
  });

  if (!startup) {
    return reply.status(404).send({ error: "Startup not found" });
  }

  const existingContact = startup.Contact[0]; // grab the first real extracted contact if it exists

  // Google Custom Search LinkedIn lookup
  const titleKeywords = ["CTO", "VP Engineering", "Head of Engineering", "Founding Engineer", "Engineering Manager"];
  const contactName = existingContact?.name || null;
  console.log(`[API] Triggered LinkedIn search for ${startup.name}, contact: ${contactName}`);
  const linkedinResult = await searchLinkedInProfile(startup.name, contactName, titleKeywords);
  console.log(`[API] LinkedIn result for ${startup.name}:`, linkedinResult);
  
  const responseData = {
    name: existingContact?.name || null,
    title: existingContact?.role || null,
    email: existingContact?.public_email || null,
    emailSource: null, // hunter or apollo if we had keys
    linkedinUrl: linkedinResult.linkedinUrl,
    linkedinConfidence: linkedinResult.linkedinConfidence,
  };

  // Update DB with found linkedin url (overwriting any hallucinated LLM guess)
  if (existingContact && linkedinResult.linkedinUrl) {
    console.log(`[API] Updating DB with new LinkedIn URL: ${linkedinResult.linkedinUrl}`);
    await prisma.contact.update({
      where: { id: existingContact.id },
      data: { linkedin_url: linkedinResult.linkedinUrl, source: 'google_custom_search' }
    });
  }

  return reply.send(responseData);
});

const start = async () => {
  try {
    // Schedule Ingestion Job (Every 12 hours)
    cron.schedule('0 */12 * * *', async () => {
      console.log('[CRON] Running scheduled Ingestion Job...');
      const job = new IngestionJob();
      await job.run();
    });

    // Schedule Daily Digest (Every day at 8 AM)
    cron.schedule('0 8 * * *', async () => {
      console.log('[CRON] Running scheduled Daily Digest...');
      const notifier = new NotificationService();
      await notifier.sendDailyDigest();
    });

    // Start background JobWorker
    const worker = new JobWorker();
    worker.start().catch(err => console.error('[JobWorker Error]', err));

    await fastify.listen({ port: 3001 });
    console.log('Backend listening on port 3001');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

if (process.env.NODE_ENV !== 'test') {
  start();
}
