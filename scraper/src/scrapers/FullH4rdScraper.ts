import { Page } from 'playwright';
import { IScraper } from './IScraper';

export class FullH4rdScraper implements IScraper {
  async scrapePrice(page: Page, url: string): Promise<number> {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    
    // El selector real dependerá del DOM actual de FullH4rd
    const priceElement = await page.waitForSelector('.precio-detalles, .price, h3.price', { timeout: 10000 });
    
    if (!priceElement) {
      throw new Error('No se pudo encontrar el precio en FullH4rd');
    }
    
    const text = await priceElement.innerText();
    const cleanPrice = text.replace(/[^0-9]/g, '');
    return parseFloat(cleanPrice);
  }
}
