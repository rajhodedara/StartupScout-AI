import Groq from 'groq-sdk';
import { StartupCandidate } from './types.js';

export class Agent3DeepResearch {
  private ai: Groq;

  constructor() {
    this.ai = new Groq({ apiKey: process.env.GROQ_API_KEY || '' });
  }

  async run(candidate: StartupCandidate): Promise<StartupCandidate> {
    const prompt = `Perform deep research for the startup "${candidate.startupName}".
    Based on their industry: "${candidate.industry}" and description: "${candidate.oneLineDescription}", 
    rationally deduce their likely tech stack and business model. Do NOT hallucinate or simulate news.
    
    Return your answer in JSON format matching exactly this schema:
    {
      "tech_stack": array of strings,
      "business_model": string
    }`;

    const response = await this.ai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' }
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("No response from Agent 3");

    const data = JSON.parse(content);

    return {
      ...candidate,
      techStack: data.tech_stack || [],
      businessModel: data.business_model,
      recentNews: data.recent_news || []
    };
  }
}
