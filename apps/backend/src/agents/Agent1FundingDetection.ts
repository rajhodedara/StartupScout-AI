import Groq from 'groq-sdk';
import { StartupCandidate } from './types.js';

export class Agent1FundingDetection {
  private ai: Groq;

  constructor() {
    this.ai = new Groq({ apiKey: process.env.GROQ_API_KEY || '' });
  }

  async run(candidate: StartupCandidate): Promise<StartupCandidate> {
    const prompt = `Analyze the following news article. 
Determine if it is announcing a genuine startup funding round (Pre-seed, Seed, Angel, Series A/B/C, Bridge).
Reject product launches, partnerships, acquisitions, IPO rumors, hiring news, or events.

Return your answer in JSON format matching exactly this schema:
{
  "is_funding": boolean (True if it is a genuine funding round),
  "round_type": string or null (E.g., "Seed", "Series A"),
  "confidence": number (Confidence score from 0.0 to 1.0),
  "reasoning": string (Brief reasoning for the classification)
}

Article:
${candidate.articleContent}`;

    const response = await this.ai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' }
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from Groq");
    }

    const data = JSON.parse(content);

    return {
      ...candidate,
      isFunding: data.is_funding,
      roundType: data.round_type,
      confidenceFunding: data.confidence,
      reasoningFunding: data.reasoning
    };
  }
}
