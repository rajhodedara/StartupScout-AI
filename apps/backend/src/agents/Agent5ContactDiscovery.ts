import Groq from 'groq-sdk';
import { StartupCandidate, CandidateContact } from './types.js';
import crypto from 'crypto';

export class Agent5ContactDiscovery {
  private ai: Groq;

  constructor() {
    this.ai = new Groq({ apiKey: process.env.GROQ_API_KEY || '' });
  }

  async run(candidate: StartupCandidate): Promise<StartupCandidate> {
    const prompt = `Identify real engineering or technical leaders (e.g., CTO, Founder, VP of Engineering) for the startup "${candidate.startupName}".
    Known founders: ${candidate.founders?.join(', ') || 'Unknown'}
    
    CRITICAL RULES:
    1. You MUST ONLY use actual real names provided in the "Known founders" list or found explicitly in the article content.
    2. Do NOT invent, hallucinate, or simulate any names. If no real names are known or inferable from the provided data, return an empty "contacts" array.
    3. You may deduce a likely email address using a common format (e.g. first.last@company.com or founders@company.com) ONLY for real, extracted names.
    
    Return your answer in JSON format matching exactly this schema:
    {
      "contacts": [
        {
          "name": "string (REAL NAME ONLY)",
          "role": "string (e.g., Founder, CTO, CEO)",
          "email": "string or null",
          "linkedin": "string or null"
        }
      ]
    }`;

    const response = await this.ai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' }
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("No response from Agent 5");

    const data = JSON.parse(content);

    const contacts: CandidateContact[] = (data.contacts || []).map((c: any) => ({
      id: crypto.randomUUID(),
      name: c.name,
      role: c.role,
      email: c.email,
      linkedin: c.linkedin
    }));

    return {
      ...candidate,
      contacts
    };
  }
}
