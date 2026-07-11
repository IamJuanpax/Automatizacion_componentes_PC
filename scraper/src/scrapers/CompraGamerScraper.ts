import { Page } from 'playwright';
import { IScraper } from './IScraper';

export class CompraGamerScraper implements IScraper {
  async scrapePrice(page: Page, url: string): Promise<number> {
    await page.goto(url, { waitUntil: 'networkidle' });
    
    // Suponiendo que el precio está en un elemento con una clase específica
    // El selector real dependerá del DOM actual de CompraGamer
    const priceElement = await page.waitForSelector('.precio-codigo, .price, .precio', { timeout: 10000 });
    
    if (!priceElement) {
      throw new Error('No se pudo encontrar el precio en CompraGamer');
    }
    
    const text = await priceElement.innerText();
    const cleanPrice = text.replace(/[^0-9]/g, '');
    return parseFloat(cleanPrice);
  }
}
