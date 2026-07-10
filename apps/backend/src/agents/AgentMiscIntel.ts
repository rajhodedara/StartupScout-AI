import { prisma } from 'db';

export class AgentFFounderIntel {
  async run(payload: any): Promise<void> {
    const { startupId } = payload;
    console.log(`[AgentF] Gathering founder intelligence for ${startupId}`);
    // Extract founder details, Github, previous exits.
  }
}

export class AgentGInvestorIntel {
  async run(payload: any): Promise<void> {
    const { startupId } = payload;
    console.log(`[AgentG] Gathering investor intelligence for ${startupId}`);
    // Match against investor tiers.
  }
}

export class AgentHContactRanking {
  async run(payload: any): Promise<void> {
    const { startupId } = payload;
    console.log(`[AgentH] Ranking contacts for ${startupId}`);
    // Rank CTO > VPE > Founder
  }
}

export class AgentIPersonalMatch {
  async run(payload: any): Promise<void> {
    const { startupId } = payload;
    console.log(`[AgentI] Evaluating personal match for ${startupId}`);
    // Compare startup tech stack against user resume/skills_json
  }
}

export class AgentJTrendIntel {
  async run(payload: any): Promise<void> {
    console.log(`[AgentJ] Generating trend ecosystem insights`);
    // Run cron job to aggregate data for trends dashboard
  }
}
