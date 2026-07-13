import { chromium } from 'playwright';
import { ScraperFactory } from './factories/ScraperFactory';
import { TelegramService } from './services/TelegramService';
import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Cargar variables de entorno desde la raíz del proyecto usando ruta absoluta basada en __dirname
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function main() {
  console.log('Iniciando monitoreo de hardware real por catálogo...');
  
  const prisma = new PrismaClient();
  const telegramService = new TelegramService();
  
  // En producción (ej. GitHub Actions) se usa headless, localmente se usa non-headless para resolver Cloudflare
  const isHeadless = process.env.HEADLESS === 'true' || process.env.NODE_ENV === 'production';
  
  const browser = await chromium.launch({
    headless: isHeadless,
    args: [
      '--disable-blink-features=AutomationControlled',
      '--no-sandbox',
      '--disable-setuid-sandbox'
    ]
  });
  
  // Configuración de catálogos a monitorear ligados a las tiendas de la DB
  const STORES_TO_MONITOR = [
    {
      storeId: 'compragamer-uuid-placeholder',
      catalogUrl: 'https://compragamer.com/productos?cate=6',
      name: 'Compra Gamer'
    },
    {
      storeId: 'fullh4rd-uuid-placeholder',
      catalogUrl: 'https://fullh4rd.com.ar/placas-de-video/nvidia',
      name: 'FullH4rd'
    }
  ];
  
  try {
    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      viewport: { width: 1366, height: 768 },
      locale: 'es-AR',
      timezoneId: 'America/Argentina/Buenos_Aires'
    });
    
    // Ocultar la propiedad navigator.webdriver que delata a los bots
    await context.addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', {
        get: () => undefined,
      });
    });

    const page = await context.newPage();

    for (const store of STORES_TO_MONITOR) {
      try {
        console.log(`\n=== Procesando Tienda: ${store.name} ===`);
        const scraper = ScraperFactory.getScraper(store.catalogUrl);
        
        let scrapedProducts: any[] = [];
        let success = false;
        const maxAttempts = 3;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
          try {
            scrapedProducts = await scraper.scrapeCatalog(page, store.catalogUrl);
            
            // Considerar como error temporal si devuelve 0 elementos (ej. página vacía por delay)
            if (scrapedProducts.length === 0) {
              throw new Error('El scraper obtuvo 0 productos en el catálogo.');
            }
            
            success = true;
            break;
          } catch (err) {
            const errMsg = err instanceof Error ? err.message : String(err);
            console.warn(`[Intento ${attempt}/${maxAttempts}] Falló scraping en ${store.name}: ${errMsg}`);
            
            if (attempt < maxAttempts) {
              const delayMs = Math.pow(2, attempt) * 1000; // 2s, 4s
              console.log(`Reintentando en ${delayMs / 1000} segundos...`);
              await page.waitForTimeout(delayMs);
            }
          }
        }

        if (!success) {
          throw new Error(`Fallo definitivo en ${store.name} tras ${maxAttempts} intentos.`);
        }

        console.log(`Se encontraron ${scrapedProducts.length} productos en el catálogo de ${store.name}.`);

        for (const scraped of scrapedProducts) {
          try {
            // 1. Buscar si el producto ya existe en la base de datos por su URL
            let dbProduct = await prisma.product.findFirst({
              where: { url: scraped.url },
              include: {
                priceHistory: {
                  orderBy: { createdAt: 'desc' },
                  take: 1
                }
              }
            });

            // 2. Si no existe, registrar el producto nuevo
            if (!dbProduct) {
              dbProduct = await prisma.product.create({
                data: {
                  name: scraped.name,
                  url: scraped.url,
                  storeId: store.storeId,
                  isActive: true
                },
                include: {
                  priceHistory: true // Retorna array vacío
                }
              });
              console.log(`[NUEVO] Registrado producto en base de datos: ${scraped.name}`);
            }

            const currentPrice = scraped.price;
            const lastHistory = dbProduct.priceHistory[0];

            // 3. Registrar el precio actual en el historial siempre
            await prisma.priceHistory.create({
              data: {
                productId: dbProduct.id,
                price: currentPrice
              }
            });

            // 4. Comparar precios si existe registro histórico anterior
            if (lastHistory) {
              const lastPrice = lastHistory.price;
              const discount = ((lastPrice - currentPrice) / lastPrice) * 100;
              
              if (currentPrice < lastPrice) {
                console.log(`Variación para ${scraped.name}: Anterior = $${lastPrice} | Nuevo = $${currentPrice} | Descuento = ${discount.toFixed(2)}%`);
                
                // Alertar si el descuento supera el 15% (pedido del usuario)
                if (discount > 15) {
                  console.log(`🚨 ¡OFERTA DETECTADA (>15%)! Enviando alerta a Telegram...`);
                  await telegramService.sendOfferAlert(scraped.name, lastPrice, currentPrice, discount, scraped.url);
                }
              }
            } else {
              console.log(`[Primer Registro] Guardado precio inicial para ${scraped.name}: $${currentPrice}`);
            }
          } catch (productErr) {
            console.error(`Error procesando item del catálogo (${scraped.name}):`, productErr);
          }
        }
      } catch (storeErr) {
        console.error(`Error procesando la tienda ${store.name}:`, storeErr);
        try {
          const screenshotPath = `error-${store.name.replace(/[^a-zA-Z0-9]/g, '_')}.png`;
          await page.screenshot({ path: screenshotPath });
          console.log(`Screenshot de error de tienda guardado en: ${screenshotPath}`);
        } catch (screenshotErr) {
          console.error('No se pudo tomar el screenshot de error de la tienda:', screenshotErr);
        }
      }
    }
  } finally {
    await browser.close();
    await prisma.$disconnect();
    console.log('\nProceso de monitoreo finalizado.');
  }
}

main().catch(console.error);
