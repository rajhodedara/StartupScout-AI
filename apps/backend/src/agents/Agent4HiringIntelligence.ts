import Groq from 'groq-sdk';
import { StartupCandidate } from './types.js';

export class Agent4HiringIntelligence {
  private ai: Groq;

  constructor() {
    this.ai = new Groq({ apiKey: process.env.GROQ_API_KEY || '' });
  }

  async run(candidate: StartupCandidate): Promise<StartupCandidate> {
    const prompt = `Evaluate the hiring intent for the startup "${candidate.startupName}".
    Funding Stage: ${candidate.fundingStage}
    Amount Raised: ${candidate.amountRaised}
    Tech Stack: ${candidate.techStack?.join(', ')}
    
    Determine if they are likely to hire engineers, provide a probability score (0.0 to 1.0), 
    categorize intent as High, Medium, or Low, and extract specific hiring signals.
    
    Return your answer in JSON format matching exactly this schema:
    {
      "hiring_intent_score": number,
      "hiring_status": string ("High", "Medium", or "Low"),
      "hiring_signals": array of strings
    }`;

    const response = await this.ai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' }
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("No response from Agent 4");

    const data = JSON.parse(content);

    return {
      ...candidate,
      hiringIntentScore: data.hiring_intent_score,
      hiringStatus: data.hiring_status,
      hiringSignals: data.hiring_signals || []
    };
  }
}
