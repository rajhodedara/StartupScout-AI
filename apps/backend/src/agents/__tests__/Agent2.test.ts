import { describe, it, expect, vi } from 'vitest';
import { Agent2InfoExtraction } from '../Agent2InfoExtraction.js';
import { StartupCandidate } from '../types.js';

vi.mock('groq-sdk', () => {
  const GroqMock = class {
    chat = {
        completions: {
          create: vi.fn().mockResolvedValue({
            choices: [{
              message: {
                content: JSON.stringify({
        startup_name: "AwesomeStartup",
        industry: "AI",
        funding_stage: "Seed",
        amount_raised: "$2M",
        currency: "USD"
      })
              }
            }]
          })
        }
    }
  };
  return { default: GroqMock, __esModule: true };
});

describe('Agent 2 - Info Extraction', () => {
  it('should process successfully', async () => {
    const agent = new Agent2InfoExtraction();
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
