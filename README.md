# StartupScout AI India

An autonomous, multi-agent research system that monitors the Indian startup ecosystem, detects newly funded startups, enriches each with hiring intelligence, and delivers a ranked, actionable list of job/internship opportunities via a Next.js dashboard.

## Overview

StartupScout AI replaces the manual grind of searching for jobs in high-growth companies. It automates the entire pipeline:
1. **Ingestion**: Scrapes RSS feeds from Indian startup news sites (Entrackr, Inc42, YourStory).
2. **Multi-Agent Pipeline**:
   - **Agent 1 (Funding Detection)**: Identifies if the article contains a genuine funding round.
   - **Agent 2 (Info Extraction)**: Extracts the startup name, amount raised, founders, and industry.
   - **Agent 3 (Deep Research)**: Simulates deep research to extract the startup's tech stack and business model.
   - **Agent 4 (Hiring Intelligence)**: Derives a Hiring Intent Score based on growth signals.
   - **Agent 5 (Contact Discovery)**: Simulates discovery of engineering leaders (CTO, VP Eng).
   - **Agent 6 (Scoring)**: Computes a unified 0-100 `OpportunityScore` for the front-end to rank.
   - **Agent 7 (Outreach Drafting)**: Generates highly personalized cold outreach emails via Groq (Llama-3.3-70b).
3. **Database (Prisma)**:## Architecture (New Company-Centric Pipeline)

StartupScout now runs on a highly-concurrent, event-driven architecture using a DB-backed Job Queue.

Instead of processing each article sequentially, the system:
1. Resolves the company to avoid duplicates (Agent A).
2. Queues concurrent downstream jobs.
3. Gathers website, tech, hiring, founder, and investor intelligence simultaneously.
4. Synthesizes a unified `OpportunityScore` for the `Startup` entity. React Server Components.
5. **Scheduler (Node-Cron)**: Automatically triggers the pipeline every 12 hours and sends a simulated Daily Digest at 8 AM.

## Architecture

We use a modern `pnpm` monorepo:
- `apps/frontend/`: Next.js 15 App Router dashboard.
- `apps/backend/`: Fastify + Node-Cron API and Multi-Agent Orchestrator.
- `packages/db/`: Shared Prisma ORM layer.

## How to Run Locally

### 1. Prerequisites
- Node.js (v18+)
- `pnpm` (v9+)

### 2. Setup
```bash
# Clone the repository and install dependencies
pnpm install

# Set up your environment variables
# Create a .env file in the root
DATABASE_URL="postgres://postgres:postgres@localhost:5432/startupscout"
GROQ_API_KEY="your_api_key_here"

# Initialize the database
cd packages/db
pnpm prisma db push
```

### 3. Run the applications
```bash
# Terminal 1: Run the Backend and Scheduler
cd apps/backend
pnpm dev

# Terminal 2: Run the Frontend Dashboard
cd apps/frontend
pnpm dev
```

Navigate to `http://localhost:3000` to view the dashboard!

## Running the Tests
Vitest is configured for the backend agents:
```bash
cd apps/backend
pnpm test
```
