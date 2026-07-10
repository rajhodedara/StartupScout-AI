/**
 * founderSearch.ts
 * Pure string-construction utilities — no network calls, no external APIs.
 *
 * buildFounderSearchUrl     → Google X-ray search for a specific role at the company
 * buildAllRoleSearchUrls    → Returns URLs for all relevant roles (founder, engineering, product, etc.)
 * buildCompanyLinkedinUrl   → Best-guess LinkedIn company page URL (may 404 — not verified)
 * buildLinkedInPeopleSearch → LinkedIn People Search URL for a specific person
 */

/**
 * Legal / generic suffixes that hurt LinkedIn match quality.
 * Founders rarely include the full legal entity name on their profile.
 * Extend this array as needed.
 */
const COMPANY_SUFFIXES: string[] = [
  'pvt. ltd.',
  'pvt. ltd',
  'pvt ltd.',
  'pvt ltd',
  'private limited',
  'inc.',
  'inc',
  'llc',
  'ltd.',
  'ltd',
  'corp.',
  'corp',
  'limited',
  'technologies',
  'solutions',
  'software',
  'services',
];

/**
 * Role groups to generate separate search URLs for.
 * Each entry becomes one clickable link on the frontend.
 */
export const ROLE_GROUPS: Array<{ label: string; keywords: string[] }> = [
  {
    label: 'Founders / CEO',
    keywords: ['founder', 'co-founder', 'CEO', 'Managing Director'],
  },
  {
    label: 'CTO / Engineering Lead',
    keywords: ['CTO', 'VP Engineering', 'Head of Engineering', 'Founding Engineer', 'Engineering Manager'],
  },
  {
    label: 'Product / Design',
    keywords: ['CPO', 'VP Product', 'Head of Product', 'Product Manager', 'Head of Design'],
  },
  {
    label: 'Business / GTM',
    keywords: ['COO', 'VP Sales', 'Head of Growth', 'VP Business Development', 'Head of Partnerships'],
  },
  {
    label: 'HR / Talent',
    keywords: ['VP People', 'Head of Talent', 'Head of HR', 'Talent Acquisition', 'Recruiter'],
  },
];

/**
 * Strip known company suffixes from a name so the search query focuses on
 * the brand name rather than the legal entity form.
 */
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
      if (next !== cleaned) {
        cleaned = next;
        changed = true;
      }
    }
  }
  return cleaned;
}

/**
 * Slugify a company name for use in a LinkedIn /company/ URL.
 */
function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Build a Google X-ray search URL for a specific set of role keywords.
 * Example: site:linkedin.com/in "Zepto" (CTO OR "VP Engineering" OR "Head of Engineering")
 */
export function buildFounderSearchUrl(companyName: string, keywords?: string[]): string {
  const cleaned = stripSuffixes(companyName);
  const roles = keywords ?? ['founder', 'co-founder', 'CTO', 'VP Engineering', 'CEO'];
  const roleQuery = roles.map(k => (k.includes(' ') ? `"${k}"` : k)).join(' OR ');
  const query = `site:linkedin.com/in "${cleaned}" (${roleQuery})`;
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

/**
 * Returns one Google search URL per role group for the given company.
 * Use this to display a set of per-role search links on the frontend.
 */
export function buildAllRoleSearchUrls(companyName: string): Array<{ label: string; url: string }> {
  return ROLE_GROUPS.map(group => ({
    label: group.label,
    url: buildFounderSearchUrl(companyName, group.keywords),
  }));
}

/**
 * Build a best-guess LinkedIn company page URL using the slugified company name.
 *
 * ⚠️ NOTE: This URL is NOT verified and may 404.
 * LinkedIn assigns company slugs — they may differ from what we generate here.
 */
export function buildCompanyLinkedinUrl(companyName: string): string {
  const cleaned = stripSuffixes(companyName);
  const slug = slugify(cleaned);
  return `https://www.linkedin.com/company/${slug}/`;
}

/**
 * Build a LinkedIn People Search URL for a specific person + company.
 * Used when we already know the contact name from article extraction.
 */
export function buildLinkedInPeopleSearch(personName: string, companyName: string): string {
  const keywords = encodeURIComponent(`${personName} ${stripSuffixes(companyName)}`);
  return `https://www.linkedin.com/search/results/people/?keywords=${keywords}`;
}
