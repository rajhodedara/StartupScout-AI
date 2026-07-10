# Project Context: StartupScout AI India

This document provides a complete technical overview of **StartupScout AI India**, detailing its architecture, ingestion pipeline, multi-agent orchestrator, database schema, tech stack, individual agent specifications, configuration, and current blockers. It is structured for consumption by an AI assistant or software engineer.

---

## 1. Project Overview

### Purpose & Use Case
StartupScout AI is an autonomous, multi-agent intelligence system that monitors the Indian startup ecosystem to detect newly funded startups, enrich them with hiring signals, and compile a ranked, actionable list of job/internship opportunities. It replaces the manual workflow of combing through startup news, finding relevant technical decision-makers on LinkedIn, and drafting personalized cold outreach messages.

### Current Status
* **Scraping & Ingestion**: Operational. Scrapes RSS feeds from three major Indian startup news sources (Entrackr, Inc42, YourStory) every 12 hours.
* **Agent Pipeline**: Operational. Processes raw articles sequentially through 7 distinct agents to qualify funding, extract details, deduce tech stack, predict hiring intent, search contacts, score opportunities, and draft outreach.
* **Database Layer**: Operational. Uses PostgreSQL with Prisma. Integrated with PostgreSQL driver adapters (`@prisma/adapter-pg`) to handle connection pooling.
* **Frontend Dashboard**: Operational. Built with Next.js 15 App Router using React Server Components (RSC) to query the database directly. Follows a custom "Industrial Mission-Control" theme (clinical, dark mode, high-density, sharp rectangular components, no soft drop-shadows or glows).
* **Testing**: Set up with Vitest. Unit tests exist for all 7 agents.

---

## 2. Architecture

### High-Level System Design
The system uses a sequential pipeline architecture. News feeds are digested into raw articles, deduplicated, and passed through the agent network before being stored in the database.

```mermaid
graph TD
    RSS[RSS Fetcher: Entrackr, Inc42, YourStory] -->|Articles| Deduplicate{Deduplicate url/hash}
    Deduplicate -->|New Article| DB_Raw[(Database: RawArticle)]
    DB_Raw -->|Trigger Pipeline| A1[Agent 1: Funding Detection]
    A1 -->|Rejects if non-funding| End[End/Log]
    A1 -->|Accepts| A2[Agent 2: Info Extraction]
    A2 -->|Startup details| A3[Agent 3: Deep Research]
    A3 -->|Tech stack & Business model| A4[Agent 4: Hiring Intel]
    A4 -->|Hiring Intent Score| A5[Agent 5: Contact Discovery]
    A5 -->|Target Leaders| A6[Agent 6: Scoring]
    A6 -->|Opportunity Score 0-100| A7[Agent 7: Outreach Drafting]
    A7 -->|Cold Email Drafts| Enrich[Enrich Founder Search URLs]
    Enrich -->|Persist transaction| DB[(PostgreSQL)]
    DB -->|React Server Components| UI[Next.js 15 Frontend Dashboard]
```

### Handoff Contract (`StartupCandidate` Interface)
Data is passed from agent to agent via a mutable state object defined by the `StartupCandidate` interface in [types.ts](file:///c:/Users/odeda/.gemini/antigravity/scratch/startup-scout-ai/apps/backend/src/agents/types.ts):

```typescript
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
  type: string; // e.g. "Email"
  body: string;
}
```

### Orchestrator Engine
The execution flow is coordinated by [Pipeline.ts](file:///c:/Users/odeda/.gemini/antigravity/scratch/startup-scout-ai/apps/backend/src/orchestrator/Pipeline.ts), which manages agent sequence, 2-second rate-limiting delays, custom URL builders, and atomic database persistence:

```typescript
export class PipelineOrchestrator {
  // Agent initializations...

  async processArticle(rawArticleId: string, url: string, content: string) {
    let candidate: StartupCandidate = { rawArticleId, sourceUrl: url, articleContent: content };

    try {
      candidate = await this.agent1.run(candidate);
      if (!candidate.isFunding) return;

      candidate = await this.agent2.run(candidate);
      await setTimeout(2000);

      candidate = await this.agent3.run(candidate);
      await setTimeout(2000);

      candidate = await this.agent4.run(candidate);
      await setTimeout(2000);

      candidate = await this.agent5.run(candidate);
      await setTimeout(2000);

      candidate = await this.agent6.run(candidate);
      await setTimeout(2000);

      candidate = await this.agent7.run(candidate);

      // Attach founder discovery URLs — pure string construction
      candidate.founderSearchUrl = buildFounderSearchUrl(candidate.startupName!);
      candidate.companyLinkedinUrl = buildCompanyLinkedinUrl(candidate.startupName!);

      await this.persistToDb(candidate);
    } catch (e) {
      console.error(`[Pipeline] Error during pipeline execution for ${rawArticleId}:`, e);
    }
  }
}
```

### Monorepo Structure
A `pnpm` monorepo configuration divides boundaries cleanly:
```
├── pnpm-workspace.yaml
├── apps/
│   ├── frontend/         # Next.js 15 App router dashboard
│   └── backend/          # Fastify server & multi-agent orchestrator
└── packages/
    └── db/               # Shared Prisma database package (PostgreSQL client)
```

---

## 3. Tech Stack

### Frontend (Next.js 15)
* **Routing**: Next.js 15 App Router (`src/app/page.tsx`, `src/app/startup/[id]/page.tsx`).
* **Data Fetching**: React Server Components query the database directly using the shared `prisma` client.
* **Interactivity**: 
  * `SyncButton.tsx` calls a Next.js Server Action (`actions.ts`) to hit backend endpoint `/api/run-pipeline`.
  * `FindContactButton.tsx` targets Fastify route `/api/startups/:id/find-contact` for on-demand LinkedIn custom searches.
* **Styling**: Inline CSS variables matching design specifications in [DESIGN.md](file:///c:/Users/odeda/.gemini/antigravity/scratch/startup-scout-ai/DESIGN.md). Monospaced metrics rendered in *JetBrains Mono*, headlines and copy in *Inter*. No TailwindCSS is used.

### Backend (Fastify)
* **Framework**: Fastify 5.x written in TypeScript.
* **CORS**: `@fastify/cors` configured to allow requests from the frontend port.
* **Scheduler**: `node-cron` schedules the ingestion pipeline (`0 */12 * * *` every 12 hours) and the Daily Digest simulation (`0 8 * * *` at 8 AM).
* **Endpoints**:
  * `POST /api/run-pipeline`: Instantiates `IngestionJob.ts` in the background.
  * `POST /api/startups/:id/find-contact`: Triggered by frontend for on-demand Google Custom Search.

### Database Schema (Prisma)
Prisma ORM is structured for a PostgreSQL database. Below is the core of [schema.prisma](file:///c:/Users/odeda/.gemini/antigravity/scratch/startup-scout-ai/packages/db/prisma/schema.prisma):

```prisma
generator client {
  provider        = "prisma-client-js"
  engineType      = "library"
  previewFeatures = ["driverAdapters"]
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Startup {
  id                   String             @id @default(uuid())
  name                 String
  description          String?
  problem              String?
  industry             String?
  website              String?
  hq                   String?
  employee_est         String?
  tech_stack           String[]
  github_url           String?
  careers_url          String?
  eng_blog_url         String?
  founder_search_url   String?            // Google X-ray search URL
  company_linkedin_url String?            // Best-guess LinkedIn company page
  created_at           DateTime           @default(now())
  FundingRound         FundingRound[]
  Contact              Contact[]
  HiringSignal         HiringSignal[]
  OpportunityScore     OpportunityScore[]
  OutreachDraft        OutreachDraft[]
  ApplicationCRM       ApplicationCRM[]
}

model FundingRound {
  id             String    @id @default(uuid())
  startup_id     String
  startup        Startup   @relation(fields: [startup_id], references: [id])
  stage          String?
  amount_raw     String?
  amount_usd     Float?
  currency       String?
  announced_date DateTime?
  source_url     String?
  investors      Investor[] @relation("FundingRoundInvestors")
}

model Contact {
  id                 String          @id @default(uuid())
  startup_id         String
  startup            Startup         @relation(fields: [startup_id], references: [id])
  name               String
  role               String?
  priority_rank      Int             @default(0)
  linkedin_url       String?
  public_email       String?
  twitter            String?
  source             String?
  is_public_verified Boolean         @default(false)
  OutreachDraft      OutreachDraft[]
}

model HiringSignal {
  id          String   @id @default(uuid())
  startup_id  String
  startup     Startup  @relation(fields: [startup_id], references: [id])
  status      String
  probability Float
  signals_json Json
}

model OpportunityScore {
  id             String   @id @default(uuid())
  startup_id     String
  startup        Startup  @relation(fields: [startup_id], references: [id])
  total          Float
  breakdown_json Json
  computed_at    DateTime @default(now())
}

model OutreachDraft {
  id         String   @id @default(uuid())
  startup_id String
  startup    Startup  @relation(fields: [startup_id], references: [id])
  contact_id String
  contact    Contact  @relation(fields: [contact_id], references: [id])
  type       String
  body       String
  created_at DateTime @default(now())
  sent       Boolean  @default(false)
}

model RawArticle {
  id           String   @id @default(uuid())
  source       String
  url          String   @unique
  title_hash   String
  published_at DateTime?
  fetched_at   DateTime @default(now())
  content      String
}
```

---

## 4. Agent Detailed Breakdown

All LLM agents integrate with the Groq SDK using the `llama-3.3-70b-versatile` model.

### Agent 1: Funding Detection (`Agent1FundingDetection.ts`)
* **Purpose**: Discard irrelevant startup news (partnerships, acquisitions, product launches) and qualify genuine funding events.
* **Input**: `StartupCandidate` with `articleContent`.
* **Output**: `isFunding: boolean`, `roundType: string | null`, `confidenceFunding: number`, `reasoningFunding: string`.
* **Prompt Logic**:
  ```
  Analyze the following news article. 
  Determine if it is announcing a genuine startup funding round (Pre-seed, Seed, Angel, Series A/B/C, Bridge).
  Reject product launches, partnerships, acquisitions, IPO rumors, hiring news, or events.
  Return your answer in JSON format matching exactly this schema:
  {
    "is_funding": boolean,
    "round_type": string or null,
    "confidence": number,
    "reasoning": string
  }
  ```
* **Limitations**: Highly dependent on clear syntax in articles. Ambiguous articles (e.g. "Acme Corp acquires a stake in Alpha LLC") can sometimes lead to false classifications.

### Agent 2: Info Extraction (`Agent2InfoExtraction.ts`)
* **Purpose**: Extract key facts directly from the article text.
* **Input**: `StartupCandidate` with `articleContent`.
* **Output**: `startupName`, `industry`, `oneLineDescription`, `problemSolved`, `fundingStage`, `amountRaised`, `currency`, `amountUsd`, `leadInvestors`, `otherInvestors`, `founders`, `announcedDate`, `headquarters`, `website`.
* **Prompt Logic**:
  ```
  Extract structured data about the startup and its funding round from the following article.
  CRITICAL: Only extract information explicitly mentioned in the article. If founders or investors are not named in the text, return an empty array. DO NOT hallucinate or guess names.
  Return your answer in JSON format matching exactly this schema:
  {
    "startup_name": string (required),
    "industry": string or null,
    ...
  }
  ```
* **Limitations**: Relies entirely on inline news copy. If information isn't written explicitly (like the company website or exact funding round stage), the field remains null.

### Agent 3: Deep Research (`Agent3DeepResearch.ts`)
* **Purpose**: Deduce the startup's probable technology stack and business model from its industry/description.
* **Input**: `StartupCandidate` with `startupName`, `industry`, `oneLineDescription`.
* **Output**: `techStack: string[]`, `businessModel: string`.
* **Prompt Logic**:
  ```
  Based on their industry: "{industry}" and description: "{description}", 
  rationally deduce their likely tech stack and business model. Do NOT hallucinate or simulate news.
  Return your answer in JSON format:
  {
    "tech_stack": array of strings,
    "business_model": string
  }
  ```
* **Limitations**: Logical deduction only. The agent does not read active network packages or scan live site assets, meaning it predicts a standard modern tech stack for the domain (e.g., React, Node, AWS for fintech) instead of verifying actual configurations.

### Agent 4: Hiring Intelligence (`Agent4HiringIntelligence.ts`)
* **Purpose**: Formulate a hiring intent profile based on funding magnitude and tech stack.
* **Input**: `StartupCandidate` with `fundingStage`, `amountRaised`, `techStack`.
* **Output**: `hiringIntentScore: number` (0.0 to 1.0), `hiringStatus: string` ("High" | "Medium" | "Low"), `hiringSignals: string[]`.
* **Prompt Logic**:
  ```
  Evaluate the hiring intent for the startup.
  Determine if they are likely to hire engineers, provide a probability score (0.0 to 1.0), 
  categorize intent as High, Medium, or Low, and extract specific hiring signals.
  Return your answer in JSON format matching exactly this schema:
  {
    "hiring_intent_score": number,
    "hiring_status": string,
    "hiring_signals": array of strings
  }
  ```
* **Limitations**: Purely heuristic and predictive based on funding status. It does not scrape live job boards (e.g. Greenhouse, Lever, LinkedIn Jobs) in real-time.

### Agent 5: Contact Discovery (`Agent5ContactDiscovery.ts`)
* **Purpose**: Identify engineering decision-makers and deduce their probable professional emails.
* **Input**: `StartupCandidate` with `founders` and `startupName`.
* **Output**: `contacts: CandidateContact[]`.
* **Prompt Logic**:
  ```
  Identify real engineering or technical leaders (e.g., CTO, Founder, VP of Engineering) for the startup.
  Known founders: {founders}
  CRITICAL RULES:
  1. You MUST ONLY use actual real names provided in the "Known founders" list or found explicitly in the article content.
  2. Do NOT invent, hallucinate, or simulate any names. If no real names are known or inferable, return an empty "contacts" array.
  3. You may deduce a likely email address using a common format (e.g. first.last@company.com or founders@company.com) ONLY for real, extracted names.
  ```
* **Limitations**: If no founders or technical leaders are named in the news text, the agent returns an empty array. Email deduction is a guess based on standard templates.

### Agent 6: Opportunity Scoring (`Agent6Scoring.ts`)
* **Purpose**: Calculate a unified, weighted priority score (0-100) to rank startups.
* **Input**: `StartupCandidate` with `amountUsd`, `hiringIntentScore`, `techStack`.
* **Output**: `opportunityScore: number`, `opportunityBreakdown: Record<string, number>`.
* **Heuristic/Scoring Logic**: Implemented in native TypeScript code:
  1. **Funding Amount (Max 30 points)**:
     * $\ge \$10\text{M}$: 30 pts
     * $\ge \$2\text{M}$: 20 pts
     * $<\$2\text{M}$: 10 pts
     * Unknown Amount (but confirmed round): 15 pts
  2. **Hiring Intent (Max 40 points)**:
     * $\text{Hiring Intent Score} \times 40$ points.
  3. **Tech Stack Match (Max 30 points)**:
     * Matches `techStack` against target tech: `react`, `next.js`, `node.js`, `typescript`, `ai`, `python`.
     * $+10$ points per matched technology, capped at 30 points.
* **Limitations**: Fully hardcoded rules and target tech stack. Not personalized dynamically to the user's specific skill sets without modifying the source code.

### Agent 7: Outreach Drafting (`Agent7Outreach.ts`)
* **Purpose**: Draft brief, high-context email outreach proposals targeting identified technical leads.
* **Input**: `StartupCandidate` with `contacts`, `startupName`, `amountRaised`, `fundingStage`, `techStack`.
* **Output**: `outreachDrafts: CandidateDraft[]`.
* **Prompt Logic**:
  ```
  Write a hyper-personalized, short, cold email to {contact.name} ({contact.role}) at {company}.
  Context: They just raised {amount} in {stage} funding.
  Their Tech Stack: {techStack}.
  My profile: A highly motivated aspiring software engineer looking for a software engineering internship.
  The email should be 3-4 sentences max, congratulate them on the round, mention a specific matching technology, and politely ask if they are open to hiring engineering interns to support their growth.
  ```
* **Limitations**: Generates structured, cold email drafts that still benefit from human polish and personalization before hitting send.

---

## 5. Current Issues & Blockers

### 1. LinkedIn & DuckDuckGo Scraping Restrictions
The system attempts to obtain real, validated LinkedIn profiles. There are test scripts (`test-ddg.ts` and `test-ddg-debug.js`) that were written to scrape DuckDuckGo search HTML (`https://html.duckduckgo.com/html/?q=...`) to bypass direct LinkedIn bot protections.
* **Issue**: Search engines have aggressive anti-bot configurations, returning redirects, captcha walls, or blocking automated headers.
* **Workaround**: The codebase currently constructs Google search X-ray URLs (`site:linkedin.com/in "CompanyName" (CTO OR Founder)`) and LinkedIn people search paths for the frontend user to click and research manually. A robust, automated API fallback (or structured custom search engine endpoint) is needed for background enrichment.

### 2. Client-Side Sync Progress Visibility
When the user clicks the "Run Pipeline" button in the Next.js frontend, it executes the pipeline in the backend asynchronously:
* **Issue**: The server responds immediately with `{ success: true, message: 'Pipeline started in background.' }`. The client side has no visual feedback on the progress of the multi-agent queue (which takes ~15-20 seconds to process due to 2s sleep intervals per agent). The page must be manually refreshed after several minutes.
* **Proposed Feature**: Implement a WebSockets connection or Server-Sent Events (SSE) stream, or set up a polling status endpoint (`GET /api/pipeline/status`) to track which agent is currently active.

### 3. Hardcoded Scoring Parameters
* **Issue**: The target tech stack matching array (`react`, `next.js`, `node.js`, `typescript`, `ai`, `python`) is hardcoded directly inside `Agent6Scoring.ts`. This makes the scoring profile static and unresponsive to changes in the active user's actual profile skills (`User.skills_json` in the Prisma schema).

---

## 6. Environment & Config

Ensure the following variables are configured in the `.env` file of both the `packages/db` package and the backend service:

```bash
# PostgreSQL DB Connection URL
DATABASE_URL="postgres://postgres:postgres@localhost:51214/template1?sslmode=disable"

# Groq Cloud SDK API Key (llama-3.3-70b-versatile calls)
GROQ_API_KEY="gsk_..."

# Google Programmable Custom Search credentials (used as lookup fallback in ContactDiscoveryService)
GOOGLE_SEARCH_API_KEY="AIzaSy..."
GOOGLE_SEARCH_CX="961aac..."

# Node Environment
NODE_ENV="development"
```

---

## 7. Recent Changes

1. **Design Tokens & System**: Implemented design system rules matching DESIGN.md (strictly clinical dark-mode dashboard aesthetics with rectangular zero-radius components, table layouts, and custom pulsing segment indicators for high scores).
2. **Search Utility Extraction**: Structured `founderSearch.ts` to clean company suffix names and output structured, click-to-search Google X-ray URL sets for different departments (Engineering, Founders, Product, HR).
3. **Database Driver Adapter Migration**: Switched Prisma DB client initialization to use native `Pool` adapter configs from `@prisma/adapter-pg` to resolve connection pool exhaustion in local dev environments.
4. **Agent Integration Tests**: Implemented a comprehensive Vitest suite verifying mock article traversal through all 7 agent schemas.
