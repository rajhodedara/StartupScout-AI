import { Source } from './Source.js';

export class SourceRegistry {
  private sources: Map<string, Source> = new Map();

  register(source: Source) {
    if (this.sources.has(source.name)) {
      throw new Error(`Source ${source.name} is already registered.`);
    }
    this.sources.set(source.name, source);
  }

  getSources(): Source[] {
    return Array.from(this.sources.values());
  }

  getSource(name: string): Source | undefined {
    return this.sources.get(name);
  }
}

export const globalRegistry = new SourceRegistry();
