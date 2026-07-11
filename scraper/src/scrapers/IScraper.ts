import { Page } from 'playwright';

export interface IScraper {
  scrapePrice(page: Page, url: string): Promise<number>;
}
