import { prisma } from 'db';

export class NotificationService {
  async sendDailyDigest() {
    console.log('[NotificationService] Generating daily digest...');

    // In a real scenario, we would filter by created_at > 24 hours ago.
    // For now, we will just grab the top 5 startups by OpportunityScore.
    const topScores = await prisma.opportunityScore.findMany({
      orderBy: { total: 'desc' },
      take: 5,
      include: {
        startup: {
          include: {
            Contact: {
              include: {
                OutreachDraft: true
              }
            }
          }
        }
      }
    });

    const startups = topScores.map(score => ({
      ...score.startup,
      OpportunityScore: [score]
    }));

    if (startups.length === 0) {
      console.log('[NotificationService] No new startups found today.');
      return;
    }

    console.log('=====================================================');
    console.log('                 DAILY DIGEST EMAIL                  ');
    console.log('=====================================================');

    startups.forEach((startup, index) => {
      const score = startup.OpportunityScore[0]?.total || 0;
      console.log(`\n#${index + 1} ${startup.name} - Score: ${score}/100`);
      console.log(`Description: ${startup.description}`);
      console.log(`Contacts Found: ${startup.Contact.length}`);
      
      startup.Contact.forEach(contact => {
        console.log(`  - ${contact.name} (${contact.role})`);
        const draft = contact.OutreachDraft[0];
        if (draft) {
          console.log(`    Draft: ${draft.body.replace(/\n/g, ' ')}`);
        }
      });
    });

    console.log('\n=====================================================');
    console.log('[NotificationService] Daily digest sent successfully.');
  }
}
