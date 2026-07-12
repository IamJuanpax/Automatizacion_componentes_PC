import { Page } from 'playwright';
import { IScraper, ScrapedProduct } from './IScraper';

export class CompraGamerScraper implements IScraper {
  async scrapeCatalog(page: Page, catalogUrl: string): Promise<ScrapedProduct[]> {
    console.log(`Navegando al catálogo de Compra Gamer: ${catalogUrl}`);
    // Usar domcontentloaded para rapidez
    await page.goto(catalogUrl, { waitUntil: 'domcontentloaded' });
    
    // Esperar a que la grilla de productos cargue
    await page.waitForSelector('a.product-card', { timeout: 15000 });
    
    // Extraer la lista de productos
    const products: ScrapedProduct[] = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('a.product-card'));
      return cards.map(card => {
        const anchor = card as HTMLAnchorElement;
        const text = anchor.innerText || '';
        
        // Separamos el texto usando el signo "$" como delimitador
        const parts = text.split('$');
        
        // Limpiamos el nombre quitando prefijos redundantes y espacios
        const rawName = parts[0] || '';
        const name = rawName
          .replace(/Placa de Video/gi, '')
          .replace(/Placa de video/gi, '')
          .trim() || 'Componente';
          
        let price = 0;
        if (parts[1]) {
          // Extraemos el primer fragmento de texto después de "$" (el precio)
          const priceText = parts[1].trim().split(/\s+/)[0] || '';
          const priceTextWithoutCents = priceText.replace(/,\d{2}$/, '');
          const cleanPrice = priceTextWithoutCents.replace(/[^0-9]/g, '');
          price = parseFloat(cleanPrice);
        }
        
        return {
          name,
          url: anchor.href,
          price
        };
      }).filter(p => p.price > 0 && p.url);
    });
    
    console.log(`Compra Gamer Scraper: Se extrajeron ${products.length} productos.`);
    return products;
  }
}
