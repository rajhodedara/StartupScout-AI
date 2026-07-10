export interface StartupCandidate {
  rawArticleId: string;
  sourceUrl: string;
  articleContent: string;
  
  // Agent 1: Funding Detection
  isFunding?: boolean;
  roundType?: string | null;
  confidenceFunding?: number;
  reasoningFunding?: string;

  // Agent 2: Info Extraction
  startupName?: string;
  industry?: string;
  oneLineDescription?: string;
  problemSolved?: string;
  fundingStage?: string;
  amountRaised?: string;
  currency?: string;
  amountUsd?: number;
  leadInvestors?: string[];
  otherInvestors?: string[];
  founders?: string[];
  announcedDate?: string;
  headquarters?: string;
  website?: string;

  // Agent 3: Deep Research
  techStack?: string[];
  businessModel?: string;
  recentNews?: string[];

  // Agent 4: Hiring Intelligence
  hiringIntentScore?: number;
  hiringStatus?: string;
  hiringSignals?: string[];

  // Agent 5: Contact Discovery
  contacts?: CandidateContact[];

  // Agent 6: Opportunity Scoring
  opportunityScore?: number;
  opportunityBreakdown?: Record<string, number>;

  // Agent 7: Outreach Drafts
  outreachDrafts?: CandidateDraft[];

  // Founder discovery URLs (generated post-Agent-7, before DB persist)
  founderSearchUrl?: string;     // Google X-ray search URL — click to find founder on LinkedIn
  companyLinkedinUrl?: string;   // Best-guess LinkedIn company page (may 404)
}

export interface CandidateContact {
  id: string; // temporary id for linking
  name: string;
  role: string;
  email?: string;
  linkedin?: string;
}

export interface CandidateDraft {
  contactId: string;
  type: string; // e.g. "Email" or "LinkedIn Message"
  body: string;
}

