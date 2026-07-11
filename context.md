📋 Plan de Proyecto: Radar de Hardware ($0 Budget)📌 

Módulo 1: Infraestructura y Base de Datos (Supabase)El modelo relacional debe soportar la flexibilidad de múltiples tiendas y mantener un histórico para calcular las ofertas basadas en porcentajes.Esquema de Base de Datos (PostgreSQL via Prisma ORM)Tabla Store (Tiendas):id (UUID, PK)name (String, Ej: "Compra Gamer", "FullH4rd")baseUrl (String)Tabla Product (Productos a monitorear):id (UUID, PK)name (String, Ej: "RTX 4060 Ti")storeId (FK $\rightarrow$ Store.id)url (String, URL específica del producto)isActive (Boolean, default: true)Tabla PriceHistory (Historial de Precios):id (UUID, PK)productId (FK $\rightarrow$ Product.id)price (Float, Precio en ARS)createdAt (Timestamp, default: now())📌 

Módulo 2: Arquitectura del Scraper (Factory Pattern)Para cumplir con los principios SOLID, la extracción de datos se desacopla utilizando el patrón Factory. Cada tienda tendrá su propia clase estratega que implementa una interfaz común.Interfaz Base (IScraper)Cada scraper específico de una tienda debe cumplir obligatoriamente con este contrato:TypeScriptinterface IScraper {
  scrapePrice(page: Page, url: string): Promise<number>;
}
Implementación del Factory (ScraperFactory)El agente de código deberá generar una clase que instancie el scraper correcto según la URL:TypeScriptclass ScraperFactory {
  static getScraper(url: string): IScraper {
    if (url.includes('compragamer.com')) return new CompraGamerScraper();
    if (url.includes('fullh4rd.com.ar')) return new FullH4rdScraper();
    throw new Error('Tienda no soportada de forma nativa');
  }
}
Lógicas específicas por Tienda:CompraGamerScraper: Debe usar page.waitForSelector('.precio-codigo') o similar, ya que renderiza del lado del cliente. Extraer el texto, limpiar caracteres ($, ., espacios) y parsearlo a número flotante.FullH4rdScraper: Al ser SSR (Server Side Rendering), el precio está disponible más rápido en el HTML. Se puede extraer buscando selectores más estáticos como .precio-detalles o mediante expresiones regulares sobre el texto.

📌 Módulo 3: Automatización (GitHub Actions Workflow)El motor de ejecución asincrónica correrá en las máquinas virtuales gratuitas de GitHub mediante un archivo de configuración .github/workflows/scraper.yml.Configuración del WorkflowEl agente de código debe estructurar el YAML con los siguientes pasos clave:YAMLname: Hardware Price Monitor

on:
  schedule:
    - cron: '0 */4 * * *' # Se ejecuta automáticamente cada 4 horas
  workflow_dispatch: # Permite ejecución manual desde la interfaz de GitHub

jobs:
  scrape:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install Dependencies
        run: npm ci

      - name: Install Playwright Browsers
        run: npx playwright install --with-deps chromium

      - name: Run Scraper Script
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
          TELEGRAM_BOT_TOKEN: ${{ secrets.TELEGRAM_BOT_TOKEN }}
          TELEGRAM_CHAT_ID: ${{ secrets.TELEGRAM_CHAT_ID }}
        run: npm run start:scraper

📌 Módulo 4: Notificaciones (Telegram Bot)Para integrarse con Telegram sin costo, se consume directamente su API de bots vía HTTP.Configuración inicial (Paso a paso para el usuario):Buscar en Telegram al usuario @BotFather e iniciar chat.Enviar el comando /newbot, asignarle un nombre y un usuario.Copiar el HTTP API Token generado (Iría en TELEGRAM_BOT_TOKEN).Buscar el bot @userinfobot para obtener tu ID de chat numérico personal (Iría en TELEGRAM_CHAT_ID).Lógica del script de envío:El script del worker evaluará la oferta: si el precio capturado es menor al último registrado en PriceHistory (por ejemplo, una reducción $> 8\%$), disparará un fetch hacia el endpoint de Telegram:Plaintexthttps://api.telegram.org/bot<TOKEN>/sendMessage
Payload (JSON):JSON{
  "chat_id": "TELEGRAM_CHAT_ID",
  "text": "🚨 ¡OFERTA DETECTADA! 🚨\n\nComponente: RTX 4060 Ti\nPrecio Anterior: $X\nPrecio Nuevo: $Y\nDescuento: Z%\n\nVer publicación: [Link]",
  "parse_mode": "Markdown"
}

📌 Módulo 5: Frontend y Panel de Control (Next.js en Vercel)Una interfaz limpia para gestionar qué queremos monitorear y visualizar las métricas.Páginas Principales:Dashboard (/): Vista de tarjetas (cards) con las placas de video activas, su precio actual, la tienda de origen y un indicador visual (verde/rojo) si bajó o subió de precio recientemente.Historial (/product/[id]): Gráfico de líneas (usando librerías livianas como recharts) que muestre la evolución del precio del producto consumiendo los datos de PriceHistory.Configuración (/admin): Un formulario simple para agregar nuevas URLs a la tabla Product.