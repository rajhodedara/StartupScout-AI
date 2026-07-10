import Parser from 'rss-parser';
import { Source, RawArticle } from '../Source.js';

export class RSSFetcher implements Source {
  public name: string;
  private feedUrl: string;
  private parser: Parser;

  constructor(name: string, feedUrl: string) {
    this.name = name;
    this.feedUrl = feedUrl;
    this.parser = new Parser({
      headers: {
        'User-Agent': 'StartupScout AI India / 1.0 (Research Bot)',
      },
    });
  }

  async fetch(): Promise<RawArticle[]> {
    try {
      const feed = await this.parser.parseURL(this.feedUrl);
      const fiveDaysAgo = new Date();
      fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);

      const articles: RawArticle[] = feed.items.map((item) => {
        const rawContent = item.contentSnippet || item.content || item.summary || '';
        const cleanContent = rawContent.replace(/<[^>]*>?/gm, '').trim();
        return {
          source: this.name,
          url: item.link || '',
          title: item.title || 'Untitled',
          published_at: item.isoDate ? new Date(item.isoDate) : undefined,
          content: cleanContent,
        };
      }).filter(a => a.url !== '' && a.published_at && a.published_at >= fiveDaysAgo);
      return articles;
    } catch (error) {
      console.error(`Error fetching RSS from ${this.name} (${this.feedUrl}):`, error);
      return [];
    }
  }
}
