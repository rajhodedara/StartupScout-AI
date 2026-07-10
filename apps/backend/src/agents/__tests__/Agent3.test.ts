import { describe, it, expect, vi } from 'vitest';
import { Agent3DeepResearch } from '../Agent3DeepResearch.js';
import { StartupCandidate } from '../types.js';

vi.mock('groq-sdk', () => {
  const GroqMock = class {
    chat = {
        completions: {
          create: vi.fn().mockResolvedValue({
            choices: [{
              message: {
                content: JSON.stringify({
        tech_stack: ["React", "Node.js", "PostgreSQL"],
        business_model: "B2B SaaS",
        recent_news: ["Launched new AI feature"]
      })
              }
            }]
          })
        }
    }
  };
  return { default: GroqMock, __esModule: true };
});

describe('Agent 3 - Deep Research', () => {
  it('should process successfully', async () => {
    const agent = new Agent3DeepResearch();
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
