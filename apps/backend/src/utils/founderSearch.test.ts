/**
 * Quick eyeball test for buildFounderSearchUrl and buildCompanyLinkedinUrl.
 * Run with: pnpm exec tsx src/utils/founderSearch.test.ts
 */
import { buildFounderSearchUrl, buildCompanyLinkedinUrl } from './founderSearch.js';
import { describe, it, expect } from 'vitest';

describe('Founder Search', () => {
  it('should build urls', () => {
    const testCases = [
      'Zepto',
      'Wow! Momo',
      'Acme Corp Pvt Ltd',
      'RapidFire Technologies Private Limited',
      'SkyNet Solutions Inc.',
    ];
    for (const name of testCases) {
      expect(buildFounderSearchUrl(name)).toBeTruthy();
      expect(buildCompanyLinkedinUrl(name)).toBeTruthy();
    }
  });
});
