import { Page } from 'playwright';
import { IScraper, ScrapedProduct } from './IScraper';

export class FullH4rdScraper implements IScraper {
  async scrapeCatalog(page: Page, catalogUrl: string): Promise<ScrapedProduct[]> {
    console.log(`Navegando al catálogo de FullH4rd: ${catalogUrl}`);
    await page.goto(catalogUrl, { waitUntil: 'domcontentloaded' });
    
    // Esperar a que carguen los elementos de la grilla de productos
    // Soportamos tanto '.results-card' como '.item'
    await page.waitForSelector('.results-card, .item, a[href*="/prod/"]', { timeout: 15000 });
    
    // Extraer la lista de productos
    const products: ScrapedProduct[] = await page.evaluate(() => {
      const productsList: ScrapedProduct[] = [];
      const seenUrls = new Set<string>();
      
      // Buscar por contenedor de tarjeta de producto (.results-card o .item)
      const itemElements = Array.from(document.querySelectorAll('.results-card, .item'));
      
      for (const item of itemElements) {
        const anchor = item.querySelector('a[href*="/prod/"]') as HTMLAnchorElement;
        
        // Encontrar el enlace que contenga el título del producto
        const titleAnchor = Array.from(item.querySelectorAll('a[href*="/prod/"]'))
          .find(a => (a.textContent || '').trim().length > 3) as HTMLAnchorElement;
          
        const titleEl = (titleAnchor || item.querySelector('h3, h2, .name') || anchor) as HTMLElement;
        const priceEl = (item.querySelector('.results-card__price-current, .price, .precio, .precio-detalles') || item) as HTMLElement;
        
        if (anchor && titleEl) {
          const url = anchor.href;
          
          // Evitar duplicados si hay varios selectores que coinciden
          if (seenUrls.has(url)) continue;
          
          const name = titleEl.innerText
            .replace(/PLACA DE VIDEO/gi, '')
            .replace(/Placa de Video/gi, '')
            .replace(/Placa de video/gi, '')
            .trim() || 'Componente';
            
          const priceText = priceEl.innerText || '';
          const matchPrice = priceText.match(/\$\s*([0-9.,]+)/);
          
          if (matchPrice && matchPrice[1]) {
            // Eliminar centavos al final (ej: ,04) antes de limpiar
            const priceTextWithoutCents = matchPrice[1].replace(/,\d{2}$/, '');
            const cleanPrice = priceTextWithoutCents.replace(/[^0-9]/g, '');
            const price = parseFloat(cleanPrice);
            
            if (price > 0) {
              seenUrls.add(url);
              productsList.push({
                name,
                url,
                price
              });
            }
          }
        }
      }

      // Estrategia 2 (Fallback): Si no encontró elementos contenedor, barremos los links
      if (productsList.length === 0) {
        const anchors = Array.from(document.querySelectorAll('a[href*="/prod/"]'));
        
        for (const anchor of anchors) {
          const htmlAnchor = anchor as HTMLAnchorElement;
          const url = htmlAnchor.href;
          if (seenUrls.has(url)) continue;
          
          const text = htmlAnchor.innerText || '';
          if (text.includes('$')) {
            const parts = text.split('$');
            const name = parts[0]
              .replace(/PLACA DE VIDEO/gi, '')
              .replace(/Placa de Video/gi, '')
              .trim() || 'Componente';
              
            const priceText = parts[1]?.replace(/[^0-9]/g, '') || '0';
            const price = parseFloat(priceText);
            
            if (price > 0) {
              seenUrls.add(url);
              productsList.push({
                name,
                url,
                price
              });
            }
          }
        }
      }
      
      return productsList;
    });
    
    console.log(`FullH4rd Scraper: Se extrajeron ${products.length} productos.`);
    return products;
  }
}
