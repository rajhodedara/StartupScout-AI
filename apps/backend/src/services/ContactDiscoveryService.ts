/**
 * LinkedIn profile discovery — builds smart search URLs since direct
 * scraping is blocked by bot protection.
 *
 * Strategy:
 * 1. If we have a contact name from article extraction, build a targeted
 *    LinkedIn People Search URL for that person + company.
 * 2. Otherwise, build a LinkedIn company search URL to find employees.
 *
 * The frontend shows these as clickable "Search on LinkedIn" links.
 * No API key or external service required.
 */
export async function searchLinkedInProfile(
  startupName: string,
  contactName: string | null,
  titleKeywords: string[]
): Promise<{
  linkedinUrl: string | null;
  linkedinConfidence: string | null;
  linkedinSearchUrl?: string;
}> {
  try {
    if (contactName) {
      // Build a LinkedIn People Search URL for the specific person
      // Format: https://www.linkedin.com/search/results/people/?keywords=NAME%20COMPANY
      const keywords = encodeURIComponent(`${contactName} ${startupName}`);
      const linkedinSearchUrl = `https://www.linkedin.com/search/results/people/?keywords=${keywords}`;

      console.log(`[LinkedIn] Built people search URL for ${contactName} at ${startupName}: ${linkedinSearchUrl}`);
      return {
        linkedinUrl: linkedinSearchUrl,
        linkedinConfidence: 'search_url',
        linkedinSearchUrl,
      };
    } else {
      // Build a LinkedIn employee search for the company by role
      const roleQuery = encodeURIComponent(`${startupName} ${titleKeywords.slice(0, 2).join(' ')}`);
      const linkedinSearchUrl = `https://www.linkedin.com/search/results/people/?keywords=${roleQuery}`;

      console.log(`[LinkedIn] Built role search URL for ${startupName}: ${linkedinSearchUrl}`);
      return {
        linkedinUrl: linkedinSearchUrl,
        linkedinConfidence: 'search_url',
        linkedinSearchUrl,
      };
    }
  } catch (error) {
    console.error('[LinkedIn] Search URL construction error:', error);
    return { linkedinUrl: null, linkedinConfidence: null };
  }
}
