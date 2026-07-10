import { describe, it, expect, vi } from 'vitest';
import { Agent1FundingDetection } from '../Agent1FundingDetection.js';
import { StartupCandidate } from '../types.js';

vi.mock('groq-sdk', () => {
  const GroqMock = class {
    chat = {
        completions: {
          create: vi.fn().mockResolvedValue({
            choices: [{
              message: {
                content: JSON.stringify({
        is_funding: true,
        round_type: "Seed",
        confidence: 0.95,
        reasoning: "The article announces a $2M seed round."
      })
              }
            }]
          })
        }
    }
  };
  return { default: GroqMock, __esModule: true };
});

describe('Agent 1 - Funding Detection', () => {
  it('should process successfully', async () => {
    const agent = new Agent1FundingDetection();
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
