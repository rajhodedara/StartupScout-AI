import 'dotenv/config';
import { globalRegistry } from '../src/collection/registry.js';
import { RSSFetcher } from '../src/collection/fetchers/RSSFetcher.js';
import { IngestionJob } from '../src/collection/IngestionJob.js';

console.log("DATABASE_URL:", process.env.DATABASE_URL);

globalRegistry.register(new RSSFetcher('TechCrunch', 'https://techcrunch.com/feed/'));
globalRegistry.register(new RSSFetcher('Inc42', 'https://inc42.com/feed/'));

new IngestionJob().run().then(() => console.log('Done')).catch(console.error);
