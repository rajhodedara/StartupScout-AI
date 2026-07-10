import Groq from 'groq-sdk';
import { StartupCandidate, CandidateDraft } from './types.js';

export class Agent7Outreach {
  private ai: Groq;

  constructor() {
    this.ai = new Groq({ apiKey: process.env.GROQ_API_KEY || '' });
  }

  async run(candidate: StartupCandidate): Promise<StartupCandidate> {
    if (!candidate.contacts || candidate.contacts.length === 0) {
      return candidate;
    }

    const drafts: CandidateDraft[] = [];

    for (const contact of candidate.contacts) {
      const prompt = `Write a hyper-personalized, short, cold email to ${contact.name} (${contact.role}) at ${candidate.startupName}.
      Context: They just raised ${candidate.amountRaised} in ${candidate.fundingStage} funding.
      Their Tech Stack: ${candidate.techStack?.join(', ')}.
      My profile: A highly motivated aspiring software engineer looking for a software engineering internship.
      
      The email should be 3-4 sentences max, congratulate them on the round, mention a specific matching technology, and politely ask if they are open to hiring engineering interns to support their growth.`;

      const response = await this.ai.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }]
      });

      const content = response.choices[0]?.message?.content;
      if (content) {
        drafts.push({
          contactId: contact.id,
          type: 'Email',
          body: content.trim()
        });
      }
    }

    return {
      ...candidate,
      outreachDrafts: drafts
    };
  }
}
