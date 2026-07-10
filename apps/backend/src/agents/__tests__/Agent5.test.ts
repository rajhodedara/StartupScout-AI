import { describe, it, expect, vi } from 'vitest';
import { Agent5ContactDiscovery } from '../Agent5ContactDiscovery.js';
import { StartupCandidate } from '../types.js';

vi.mock('groq-sdk', () => {
  const GroqMock = class {
    chat = {
        completions: {
          create: vi.fn().mockResolvedValue({
            choices: [{
              message: {
                content: JSON.stringify({
        contacts: [
          { name: "John Doe", role: "CTO", email: "john@test.com" },
          { name: "Jane Smith", role: "Founder", linkedin: "linkedin.com/in/jane" }
        ]
      })
              }
            }]
          })
        }
    }
  };
  return { default: GroqMock, __esModule: true };
});

describe('Agent 5 - Contact Discovery', () => {
  it('should process successfully', async () => {
    const agent = new Agent5ContactDiscovery();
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
