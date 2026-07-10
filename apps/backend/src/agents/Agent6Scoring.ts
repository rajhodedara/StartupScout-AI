import { StartupCandidate } from './types.js';

export class Agent6Scoring {
  // Target skills the job seeker wants to match
  private targetTech = ['react', 'next.js', 'node.js', 'typescript', 'ai', 'python'];

  async run(candidate: StartupCandidate): Promise<StartupCandidate> {
    let score = 0;
    const breakdown: Record<string, number> = {};

    // 1. Funding Amount Score (up to 30 points)
    if (candidate.amountUsd) {
      if (candidate.amountUsd >= 10_000_000) { score += 30; breakdown['Funding ($10M+)'] = 30; }
      else if (candidate.amountUsd >= 2_000_000) { score += 20; breakdown['Funding ($2M+)'] = 20; }
      else { score += 10; breakdown['Funding (<$2M)'] = 10; }
    } else {
      score += 15; // default for unknown amount but confirmed round
      breakdown['Funding (Unknown Amount)'] = 15;
    }

    // 2. Hiring Intent Score (up to 40 points)
    const hiringScore = Math.round((candidate.hiringIntentScore || 0) * 40);
    score += hiringScore;
    breakdown['Hiring Intent'] = hiringScore;

    // 3. Tech Stack Match (up to 30 points)
    const matchedTech = (candidate.techStack || []).filter(t => 
      this.targetTech.some(target => t.toLowerCase().includes(target))
    );
    
    const techScore = Math.min(30, matchedTech.length * 10);
    score += techScore;
    breakdown['Tech Stack Match'] = techScore;

    return {
      ...candidate,
      opportunityScore: score,
      opportunityBreakdown: breakdown
    };
  }
}
