import { describe, it, expect } from 'vitest';
import { Agent6Scoring } from '../Agent6Scoring.js';
import { StartupCandidate } from '../types.js';

describe('Agent 6 - Opportunity Scoring', () => {
  it('should calculate score correctly based on inputs', async () => {
    const agent = new Agent6Scoring();
    const candidate: StartupCandidate = {
      rawArticleId: '1',
      sourceUrl: '',
      articleContent: '',
      startupName: 'TestStartup',
      amountUsd: 5_000_000,      // 20 points
      hiringIntentScore: 0.8,    // 32 points
      techStack: ['React', 'Node.js', 'AWS'] // 2 matching -> 20 points
    };

    const result = await agent.run(candidate);

    expect(result.opportunityScore).toBe(72); // 20 + 32 + 20
    expect(result.opportunityBreakdown).toHaveProperty('Funding ($2M+)');
    expect(result.opportunityBreakdown).toHaveProperty('Hiring Intent');
    expect(result.opportunityBreakdown).toHaveProperty('Tech Stack Match');
  });
});
