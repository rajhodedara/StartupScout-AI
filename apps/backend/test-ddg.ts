// Quick test of DuckDuckGo-based LinkedIn search
import { searchLinkedInProfile } from './src/services/ContactDiscoveryService.ts';

const titleKeywords = ['CTO', 'VP Engineering', 'Head of Engineering', 'Founding Engineer'];

console.log('--- Test 1: Known name (Zepto / Kaivalya Vohra) ---');
const res1 = await searchLinkedInProfile('Zepto', 'Kaivalya Vohra', titleKeywords);
console.log('Result:', res1);

console.log('\n--- Test 2: Startup + keywords, no name ---');
const res2 = await searchLinkedInProfile('Wow! Momo', null, titleKeywords);
console.log('Result:', res2);

console.log('\n--- Test 3: Fake startup (should return null) ---');
const res3 = await searchLinkedInProfile('XyzFakeStartup99999', null, titleKeywords);
console.log('Result:', res3);
