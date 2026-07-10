/**
 * founderSearch.ts (frontend copy)
 * Pure string-construction utilities — no network calls, no external APIs.
 * Mirrors apps/backend/src/utils/founderSearch.ts
 */

const COMPANY_SUFFIXES: string[] = [
  'pvt. ltd.', 'pvt. ltd', 'pvt ltd.', 'pvt ltd',
  'private limited', 'inc.', 'inc', 'llc', 'ltd.', 'ltd',
  'corp.', 'corp', 'limited', 'technologies', 'solutions', 'software', 'services',
];

const ROLE_GROUPS: Array<{ label: string; keywords: string[] }> = [
  { label: 'Founders / CEO', keywords: ['founder', 'co-founder', 'CEO', 'Managing Director'] },
  { label: 'CTO / Engineering Lead', keywords: ['CTO', 'VP Engineering', 'Head of Engineering', 'Founding Engineer', 'Engineering Manager'] },
  { label: 'Product / Design', keywords: ['CPO', 'VP Product', 'Head of Product', 'Product Manager', 'Head of Design'] },
  { label: 'Business / GTM', keywords: ['COO', 'VP Sales', 'Head of Growth', 'VP Business Development', 'Head of Partnerships'] },
  { label: 'HR / Talent', keywords: ['VP People', 'Head of Talent', 'Head of HR', 'Talent Acquisition', 'Recruiter'] },
];

function stripSuffixes(companyName: string): string {
  let cleaned = companyName.trim();
  let changed = true;
  while (changed) {
    changed = false;
    for (const suffix of COMPANY_SUFFIXES) {
      const pattern = new RegExp(
        `[,\\s]+${suffix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`,
        'i'
      );
      const next = cleaned.replace(pattern, '').trim();
      if (next !== cleaned) { cleaned = next; changed = true; }
    }
  }
  return cleaned;
}

export function buildFounderSearchUrl(companyName: string, keywords?: string[]): string {
  const cleaned = stripSuffixes(companyName);
  const roles = keywords ?? ['founder', 'co-founder', 'CTO', 'VP Engineering', 'CEO'];
  const roleQuery = roles.map(k => (k.includes(' ') ? `"${k}"` : k)).join(' OR ');
  const query = `site:linkedin.com/in "${cleaned}" (${roleQuery})`;
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

export function buildAllRoleSearchUrls(companyName: string): Array<{ label: string; url: string }> {
  return ROLE_GROUPS.map(group => ({
    label: group.label,
    url: buildFounderSearchUrl(companyName, group.keywords),
  }));
}

export function buildLinkedInPeopleSearch(personName: string, companyName: string): string {
  const keywords = encodeURIComponent(`${personName} ${stripSuffixes(companyName)}`);
  return `https://www.linkedin.com/search/results/people/?keywords=${keywords}`;
}
