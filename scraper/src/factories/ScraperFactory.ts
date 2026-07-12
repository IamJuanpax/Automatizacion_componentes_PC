import { IScraper } from '../scrapers/IScraper';
import { CompraGamerScraper } from '../scrapers/CompraGamerScraper';
import { FullH4rdScraper } from '../scrapers/FullH4rdScraper';

export class ScraperFactory {
  static getScraper(url: string): IScraper {
    if (url.includes('compragamer.com')) {
      return new CompraGamerScraper();
    }
    if (url.includes('fullh4rd.com.ar')) {
      return new FullH4rdScraper();
    }
    throw new Error('Tienda no soportada de forma nativa: ' + url);
  }
}
