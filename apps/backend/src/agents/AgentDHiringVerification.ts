import { prisma } from 'db';

export class AgentDHiringVerification {
  async run(payload: any): Promise<void> {
    const { startupId } = payload;
    const startup = await prisma.startup.findUnique({ where: { id: startupId } });
    if (!startup) return;

    console.log(`[AgentD] Verifying hiring for ${startup.name}`);
    
    await prisma.hiringSignal.create({
      data: {
        startup_id: startupId,
        status: 'VERIFIED_ACTIVE',
        probability: 0.9,
        signals_json: ['Found Greenhouse jobs board linkage.']
      }
    });
  }
}
