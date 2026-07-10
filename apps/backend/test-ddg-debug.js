// Inspect what DuckDuckGo actually returns
const query = 'Zepto Kaivalya Vohra linkedin';
const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;

const res = await fetch(url, {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.5',
  }
});

const html = await res.text();
console.log('Status:', res.status);
console.log('Content length:', html.length);
// Print first 3000 chars to see what we're getting
console.log('HTML preview:\n', html.slice(0, 3000));
// Check if uddg= pattern exists at all
const uddgCount = (html.match(/uddg=/g) || []).length;
const linkedinCount = (html.match(/linkedin\.com/g) || []).length;
console.log('\nuddg= occurrences:', uddgCount);
console.log('linkedin.com occurrences:', linkedinCount);
