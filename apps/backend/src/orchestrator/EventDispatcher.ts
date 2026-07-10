import { prisma } from 'db';
import { AgentACompanyResolver } from '../agents/AgentACompanyResolver.js';
import { AgentBWebsiteIntel } from '../agents/AgentBWebsiteIntel.js';
import { AgentCTechVerification } from '../agents/AgentCTechVerification.js';
import { AgentDHiringVerification } from '../agents/AgentDHiringVerification.js';
import { AgentEEmployeeGrowth } from '../agents/AgentEEmployeeGrowth.js';
import { AgentFFounderIntel, AgentGInvestorIntel, AgentHContactRanking, AgentIPersonalMatch } from '../agents/AgentMiscIntel.js';

export class EventDispatcher {
  private agentA: AgentACompanyResolver;
  private agentB: AgentBWebsiteIntel;
  private agentC: AgentCTechVerification;
  private agentD: AgentDHiringVerification;
  private agentE: AgentEEmployeeGrowth;
  private agentF: AgentFFounderIntel;
  private agentG: AgentGInvestorIntel;
  private agentH: AgentHContactRanking;
  private agentI: AgentIPersonalMatch;

  constructor() {
    this.agentA = new AgentACompanyResolver();
    this.agentB = new AgentBWebsiteIntel();
    this.agentC = new AgentCTechVerification();
    this.agentD = new AgentDHiringVerification();
    this.agentE = new AgentEEmployeeGrowth();
    this.agentF = new AgentFFounderIntel();
    this.agentG = new AgentGInvestorIntel();
    this.agentH = new AgentHContactRanking();
    this.agentI = new AgentIPersonalMatch();
  }

  public async dispatch(job: any) {
    const payload = job.payload_json;
    
    switch (job.type) {
      case 'COMPANY_RESOLUTION':
        console.log(`[EventDispatcher] Routing to Agent A (Company Resolver) for RawArticle: ${payload.rawArticleId}`);
        await this.agentA.run(payload);
        break;
      
      case 'WEBSITE_INTEL':
        console.log(`[EventDispatcher] Routing to Agent B (Website Intel) for Startup: ${payload.startupId}`);
        await this.agentB.run(payload);
        break;

      case 'TECH_VERIFICATION':
        console.log(`[EventDispatcher] Routing to Agent C (Tech Verification) for Startup: ${payload.startupId}`);
        await this.agentC.run(payload);
        break;

      case 'HIRING_VERIFICATION':
        console.log(`[EventDispatcher] Routing to Agent D (Hiring Verification) for Startup: ${payload.startupId}`);
        await this.agentD.run(payload);
        break;

      case 'EMPLOYEE_GROWTH':
        console.log(`[EventDispatcher] Routing to Agent E (Employee Growth) for Startup: ${payload.startupId}`);
        await this.agentE.run(payload);
        break;

      case 'FOUNDER_INTEL':
        console.log(`[EventDispatcher] Routing to Agent F (Founder Intel) for Startup: ${payload.startupId}`);
        await this.agentF.run(payload);
        break;

      case 'INVESTOR_INTEL':
        console.log(`[EventDispatcher] Routing to Agent G (Investor Intel) for Startup: ${payload.startupId}`);
        await this.agentG.run(payload);
        break;

      case 'CONTACT_RANKING':
        console.log(`[EventDispatcher] Routing to Agent H (Contact Ranking) for Startup: ${payload.startupId}`);
        await this.agentH.run(payload);
        break;

      case 'PERSONAL_MATCH':
        console.log(`[EventDispatcher] Routing to Agent I (Personal Match) for Startup: ${payload.startupId}`);
        await this.agentI.run(payload);
        break;
        
      default:
        throw new Error(`Unknown job type: ${job.type}`);
    }
  }
}

