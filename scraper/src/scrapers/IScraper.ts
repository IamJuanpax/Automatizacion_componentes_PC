import { Page } from 'playwright';

export interface ScrapedProduct {
  name: string;
  url: string;
  price: number;
}

export interface IScraper {
  scrapeCatalog(page: Page, catalogUrl: string): Promise<ScrapedProduct[]>;
}
