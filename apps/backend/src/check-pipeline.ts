import { prisma } from 'db';

async function checkPipeline() {
  const executions = await prisma.agentExecutionHistory.findMany({
    orderBy: { created_at: 'desc' },
    take: 10
  });

  console.log('--- RECENT AGENT EXECUTIONS ---');
  executions.forEach(ex => {
    console.log(`[${ex.created_at.toISOString()}] ${ex.agent_name} - ${ex.status} (${ex.duration_ms}ms, ${ex.tokens_used} tokens)`);
  });

  const jobs = await prisma.jobQueue.findMany({
    orderBy: { updated_at: 'desc' },
    take: 5
  });

  console.log('\n--- RECENT JOB QUEUE ---');
  jobs.forEach(job => {
    console.log(`[${job.updated_at.toISOString()}] Job ${job.id} - ${job.type} - ${job.status} (attempts: ${job.attempts})`);
    if (job.error) console.log(`ERROR: ${job.error}`);
  });

  process.exit(0);
}

checkPipeline();
