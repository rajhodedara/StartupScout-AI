import Groq from 'groq-sdk';
import { StartupCandidate } from './types.js';

export class Agent2InfoExtraction {
  private ai: Groq;

  constructor() {
    this.ai = new Groq({ apiKey: process.env.GROQ_API_KEY || '' });
  }

  async run(candidate: StartupCandidate): Promise<StartupCandidate> {
    const prompt = `Extract structured data about the startup and its funding round from the following article.
    CRITICAL: Only extract information explicitly mentioned in the article. If founders or investors are not named in the text, return an empty array. DO NOT hallucinate or guess names.

Return your answer in JSON format matching exactly this schema:
{
  "startup_name": string (required),
  "industry": string or null,
  "one_line_description": string or null,
  "problem_solved": string or null,
  "funding_stage": string or null,
  "amount_raised": string or null (Raw amount like "$5M" or "₹30 Cr"),
  "currency": string or null ("USD" or "INR"),
  "amount_usd": number or null (Convert to USD number if possible),
  "lead_investors": array of strings or null,
  "other_investors": array of strings or null,
  "founders": array of strings or null,
  "announced_date": string or null (ISO format date string),
  "headquarters": string or null,
  "website": string or null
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
      startupName: data.startup_name,
      industry: data.industry,
      oneLineDescription: data.one_line_description,
      problemSolved: data.problem_solved,
      fundingStage: data.funding_stage,
      amountRaised: data.amount_raised,
      currency: data.currency,
      amountUsd: data.amount_usd,
      leadInvestors: data.lead_investors || [],
      otherInvestors: data.other_investors || [],
      founders: data.founders || [],
      announcedDate: data.announced_date,
      headquarters: data.headquarters,
      website: data.website
    };
  }
}
