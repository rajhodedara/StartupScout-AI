import { describe, it, expect, vi } from 'vitest';
import { Agent4HiringIntelligence } from '../Agent4HiringIntelligence.js';
import { StartupCandidate } from '../types.js';

vi.mock('groq-sdk', () => {
  const GroqMock = class {
    chat = {
        completions: {
          create: vi.fn().mockResolvedValue({
            choices: [{
              message: {
                content: JSON.stringify({
        hiring_intent_score: 0.9,
        hiring_status: "High",
        hiring_signals: ["Raised Seed round", "Using React and Node.js"]
      })
              }
            }]
          })
        }
    }
  };
  return { default: GroqMock, __esModule: true };
});

describe('Agent 4 - Hiring Intelligence', () => {
  it('should process successfully', async () => {
    const agent = new Agent4HiringIntelligence();
    const candidate: StartupCandidate = {
      rawArticleId: '1',
      sourceUrl: 'http://test.com',
      articleContent: 'Test',
      startupName: 'Test',
      industry: 'Test',
      oneLineDescription: 'Test',
      fundingStage: 'Seed',
      amountRaised: '2M',
      techStack: [],
      founders: ['John']
    };
    const result = await agent.run(candidate);
    expect(result).toBeDefined();
  });
});
