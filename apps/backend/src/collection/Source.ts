export interface RawArticle {
  source: string;
  url: string;
  title: string;
  published_at?: Date;
  content: string;
}

export interface Source {
  name: string;
  fetch(): Promise<RawArticle[]>;
}
