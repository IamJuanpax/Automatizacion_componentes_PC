📋 Plan de Proyecto: HardDrop ($0 Budget) - Estado Final

📌 Módulo 1: Infraestructura y Base de Datos (Supabase)
El modelo relacional soporta múltiples tiendas y mantiene un histórico de precios para calcular las ofertas.
Esquema de Base de Datos (PostgreSQL via Prisma ORM)
*   Tabla Store (Tiendas): id (String, PK), name (String), baseUrl (String)
*   Tabla Product (Productos a monitorear): id (String, PK), name (String), storeId (FK -> Store.id), url (String), isActive (Boolean)
*   Tabla PriceHistory (Historial de Precios): id (String, PK), productId (FK -> Product.id), price (Float), createdAt (Timestamp)

📌 Módulo 2: Arquitectura del Scraper (Factory Pattern & Catálogos)
Para cumplir con los principios SOLID, la extracción de datos se desacopla utilizando el patrón Factory y el scraping por catálogo.
Interfaz Base (IScraper)
Cada scraper específico de una tienda debe cumplir obligatoriamente con este contrato:
```typescript
export interface ScrapedProduct {
  name: string;
  url: string;
  price: number;
}

export interface IScraper {
  scrapeCatalog(page: Page, catalogUrl: string): Promise<ScrapedProduct[]>;
}
```
Implementación del Factory (ScraperFactory)
Instancia el scraper correcto según el dominio de la URL de catálogo:
```typescript
class ScraperFactory {
  static getScraper(url: string): IScraper {
    if (url.includes('compragamer.com')) return new CompraGamerScraper();
    if (url.includes('fullh4rd.com.ar')) return new FullH4rdScraper();
    throw new Error('Tienda no soportada de forma nativa');
  }
}
```
Lógicas específicas por Tienda:
*   CompraGamerScraper: Extrae productos de la grilla buscando `a.product-card`, divide por "$" y formatea nombre y precio (descartando decimales).
*   FullH4rdScraper: Extrae productos de la grilla buscando `.results-card` e `.item`. Limpia los decimales de centavos (,00) para evitar distorsión de miles.

📌 Módulo 3: Automatización (GitHub Actions Workflow)
El scraper corre en la nube de manera gratuita mediante `.github/workflows/scraper.yml`:
*   Se ejecuta automáticamente mediante un cron cada 4 horas y soporta ejecución manual.
*   Tiene un paso previo `Build Scraper` para compilar TypeScript y carga las credenciales desde los GitHub Repository Secrets.

📌 Módulo 4: Notificaciones (Telegram Bot)
Se integra con Telegram consumiendo su API de bots vía HTTP:
*   El script evalúa la oferta: si el precio capturado es menor al último registrado en PriceHistory en la base de datos (con una reducción > 15%), dispara el fetch a Telegram:
    `https://api.telegram.org/bot<TOKEN>/sendMessage`
    Con parse_mode: "Markdown".

📌 Módulo 5: Frontend y Panel de Control (Next.js en Vercel)
Una interfaz interactiva premium con estilo gamer y cyberpunk para buscar y filtrar componentes:
*   Página Principal (/): Consume datos reales con Prisma Client y los pasa a un Client Component (`ProductsView.tsx`).
*   Barra de búsqueda de texto y botones de filtro por Tienda y Ordenamiento (por precio o porcentaje de descuento).
*   Sección destacada superior con "🔥 Top Ofertas" para los mayores descuentos detectados.
*   Línea de tiempo (Timeline) vertical desplegable en cada tarjeta para consultar las variaciones de precio históricas.