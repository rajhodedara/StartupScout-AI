import Parser from 'rss-parser';

async function test() {
  const parser = new Parser({
    headers: {
      'User-Agent': 'StartupScout AI India / 1.0 (Research Bot)',
    },
  });
  const urls = [
    'https://entrackr.com/feed/',
    'https://inc42.com/feed/',
    'https://yourstory.com/feed'
  ];
  for (const url of urls) {
    try {
      console.log(`Fetching ${url}...`);
      const feed = await parser.parseURL(url);
      console.log(`Success! Found ${feed.items.length} items from ${url}`);
      if (feed.items.length > 0) {
        console.log(`First item: ${feed.items[0].title}`);
      }
    } catch (e) {
      console.error(`Error fetching ${url}:`, e);
    }
  }
}
test();
