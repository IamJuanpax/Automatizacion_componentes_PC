import { chromium } from 'playwright';
import { ScraperFactory } from './factories/ScraperFactory';
import { TelegramService } from './services/TelegramService';
// import { PrismaClient } from '@prisma/client'; // Descomentar al integrar DB real
import * as dotenv from 'dotenv';

dotenv.config({ path: '../.env' }); // Apuntar al .env en la raíz

async function main() {
  console.log('Iniciando monitoreo de hardware...');
  
  // const prisma = new PrismaClient();
  const telegramService = new TelegramService();
  const browser = await chromium.launch();
  
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    
    // Aquí se leerían los productos de la base de datos
    const mockProducts = [
      { id: '1', name: 'RTX 4060 Ti', url: 'https://compragamer.com/mock-url-4060' },
      { id: '2', name: 'Ryzen 5 7600X', url: 'https://fullh4rd.com.ar/mock-url-7600x' }
    ];

    for (const product of mockProducts) {
      try {
        console.log(`Scrapeando: ${product.name} en ${product.url}`);
        const scraper = ScraperFactory.getScraper(product.url);
        
        // Mocking para no fallar si las URLs no son reales durante el init
        // const currentPrice = await scraper.scrapePrice(page, product.url);
        console.log(`Simulando obtención de precio para ${product.name}...`);
        const currentPrice = 400000; // Mock
        
        // Lógica de alerta simulada
        const lastPrice = 450000;
        const discount = ((lastPrice - currentPrice) / lastPrice) * 100;
        
        if (currentPrice < lastPrice && discount > 8) {
          console.log(`Oferta encontrada para ${product.name}! Enviando alerta...`);
          await telegramService.sendOfferAlert(product.name, lastPrice, currentPrice, discount, product.url);
        }
      } catch (err) {
        console.error(`Error procesando ${product.name}:`, err);
      }
    }
  } finally {
    await browser.close();
    // await prisma.$disconnect();
    console.log('Proceso finalizado.');
  }
}

main().catch(console.error);
