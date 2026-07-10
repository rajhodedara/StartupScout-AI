import { prisma } from 'db';
import { EventDispatcher } from '../orchestrator/EventDispatcher.js';
import { setTimeout } from 'timers/promises';

export class JobWorker {
  private isRunning: boolean = false;
  private dispatcher: EventDispatcher;

  constructor() {
    this.dispatcher = new EventDispatcher();
  }

  public async start() {
    this.isRunning = true;
    console.log('[JobWorker] Started polling for jobs...');
    
    while (this.isRunning) {
      try {
        await this.poll();
      } catch (error) {
        console.error('[JobWorker] Error in poll loop:', error);
      }
      // Wait before polling again
      await setTimeout(2000);
    }
  }

  public stop() {
    this.isRunning = false;
    console.log('[JobWorker] Stopping...');
  }

  private async poll() {
    // 1. Find the oldest PENDING or FAILED job that is ready to run
    const job = await prisma.jobQueue.findFirst({
      where: {
        status: { in: ['PENDING', 'FAILED'] },
        run_after: { lte: new Date() },
        attempts: { lt: 3 }
      },
      orderBy: { created_at: 'asc' }
    });

    if (!job) {
      return; // No jobs ready
    }

    // 2. Mark as PROCESSING to prevent other workers from grabbing it (optimistic locking could be used, but this is simple for a single instance)
    const processingJob = await prisma.jobQueue.update({
      where: { id: job.id, status: job.status }, // Simple concurrency check
      data: { status: 'PROCESSING', updated_at: new Date() }
    }).catch(() => null);

    if (!processingJob) return; // Someone else grabbed it

    console.log(`[JobWorker] Processing job ${job.id} of type ${job.type} (Attempt ${job.attempts + 1})`);

    try {
      // 3. Execute the job via EventDispatcher
      await this.dispatcher.dispatch(job);

      // 4. Mark as COMPLETED
      await prisma.jobQueue.update({
        where: { id: job.id },
        data: { status: 'COMPLETED', updated_at: new Date() }
      });
      console.log(`[JobWorker] Job ${job.id} completed successfully.`);

    } catch (error: any) {
      console.error(`[JobWorker] Job ${job.id} failed:`, error.message);
      
      const newAttempts = job.attempts + 1;
      const isDead = newAttempts >= job.max_attempts;
      
      // Calculate backoff (e.g., 2^attempts * 10 seconds)
      const backoffMs = Math.pow(2, newAttempts) * 10000;
      
      await prisma.jobQueue.update({
        where: { id: job.id },
        data: { 
          status: isDead ? 'DEAD_LETTER' : 'FAILED', 
          attempts: newAttempts,
          error: error.message,
          run_after: new Date(Date.now() + backoffMs),
          updated_at: new Date()
        }
      });
      
      if (isDead) {
        console.error(`[JobWorker] Job ${job.id} reached max attempts and is now DEAD_LETTER.`);
      }
    }
  }
}
