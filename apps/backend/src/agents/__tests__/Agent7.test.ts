import { describe, it, expect, vi } from 'vitest';
import { Agent7Outreach } from '../Agent7Outreach.js';
import { StartupCandidate } from '../types.js';

vi.mock('groq-sdk', () => {
  return {
    default: class { chat = {
        completions: {
          create: vi.fn().mockResolvedValue({
            choices: [{
              message: {
                content: "Subject: Congrats on the Seed round!\n\nHi John, congrats! Saw you use React."
              }
            }]
          })
        } } }
  };
});

describe('Agent 7 - Outreach Drafting', () => {
  it('should generate drafts for contacts', async () => {
    const agent = new Agent7Outreach();
    const candidate: StartupCandidate = {
      rawArticleId: '1',
      sourceUrl: '',
      articleContent: '',
      startupName: 'TestStartup',
      contacts: [
        { id: 'c1', name: 'John', role: 'CTO' }
      ]
    };

    const result = await agent.run(candidate);

    expect(result.outreachDrafts).toBeDefined();
    expect(result.outreachDrafts).toHaveLength(1);
    expect(result.outreachDrafts![0].contactId).toBe('c1');
    expect(result.outreachDrafts![0].body).toContain('Congrats');
  });
});
