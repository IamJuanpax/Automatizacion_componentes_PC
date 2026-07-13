# HardDrop 🚀 — Rastreador y Alertas de Precios de Hardware Gamer

**HardDrop** es una solución automatizada y profesional para monitorear precios de componentes de PC en las principales tiendas de hardware de Argentina (como **Compra Gamer** y **FullH4rd**). El sistema barre automáticamente los catálogos en vivo, registra productos nuevos en la base de datos de Supabase, guarda el historial de precios y envía alertas en tiempo real mediante un **Bot de Telegram** cuando detecta ofertas con descuentos reales mayores al 15%. También provee un **Panel Web Interactivo** en Next.js con estilo gamer/cyberpunk para buscar, filtrar y analizar la evolución de precios.

---

## 📌 Arquitectura del Proyecto

El proyecto está estructurado como un monorepositorio utilizando **npm Workspaces**, dividido en tres módulos principales:

1.  **`prisma/` (Base de Datos & ORM)**: Define el esquema relacional PostgreSQL (alojado en **Supabase** de forma gratuita) y maneja la inicialización de las tiendas mediante un script de semilla (seed).
2.  **`scraper/` (Worker Automatizado)**: Un scraper robusto escrito en TypeScript usando **Playwright** configurado para evadir bloqueos de bots. Utiliza el patrón *Factory* y procesa catálogos de manera resiliente mediante un sistema de reintentos con backoff exponencial.
3.  **`web/` (Panel de Control & Frontend)**: Una interfaz interactiva premium con estética gamer y cyberpunk desarrollada en **Next.js** que conecta con Supabase para listar productos reales, filtrar por tienda, buscar por texto, ordenar por precios o descuentos y desplegar una línea de tiempo (timeline) con el historial de precios.

---

## ⚙️ Recursos y Requisitos

Para que este proyecto funcione correctamente, necesitas configurar los siguientes recursos externos y herramientas locales:

### 1. Requisitos Locales
*   **Node.js** (v20 o superior recomendado).
*   **npm** (v10 o superior).

### 2. Base de Datos (PostgreSQL / Supabase)
El sistema requiere una base de datos PostgreSQL. Puedes crear un proyecto gratuito en [Supabase](https://supabase.com/):
*   **DATABASE_URL**: Dirección de conexión directa para transacciones de lectura/escritura en local.
*   **DIRECT_URL**: Dirección de conexión para migraciones de esquemas en Prisma.

### 3. Canal de Alertas (Telegram Bot)
Las notificaciones de ofertas se envían usando la API de Bots de Telegram. Sigue estos pasos para configurarlo:
1.  En Telegram, inicia una conversación con [@BotFather](https://t.me/BotFather) y envía el comando `/newbot`.
2.  Sigue las instrucciones para asignarle un nombre y un usuario. Copia el token de acceso HTTP generado (este será tu `TELEGRAM_BOT_TOKEN`).
3.  Inicia la conversación (presiona **Iniciar**) con tu bot recién creado.
4.  Para obtener tu ID de chat personal, busca y chatea con [@userinfobot](https://t.me/userinfobot). Copia el ID numérico devuelto (este será tu `TELEGRAM_CHAT_ID`).

### 4. Automatización (GitHub Actions)
El scraper está preparado para ejecutarse automáticamente en la nube sin costo mediante GitHub Actions (`.github/workflows/scraper.yml`):
*   Se ejecuta mediante un cron cada **4 horas** de manera programada.
*   Permite ejecución manual desde la interfaz de GitHub mediante `workflow_dispatch`.
*   **Importante**: Requiere configurar los Secrets del repositorio en GitHub (`Settings > Secrets and variables > Actions`) con las mismas variables del archivo `.env` (`DATABASE_URL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`) para que el bot pueda acceder a Supabase y Telegram en producción.

---

## 📂 Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto basándote en el archivo `.env.example`:

```env
# Configuración de Base de Datos (Supabase / PostgreSQL)
DATABASE_URL="postgresql://usuario:contraseña@servidor:puerto/base_de_datos?schema=public"
DIRECT_URL="postgresql://usuario:contraseña@servidor:puerto/base_de_datos?schema=public"

# Configuración del Bot de Telegram
TELEGRAM_BOT_TOKEN="tu_token_de_telegram"
TELEGRAM_CHAT_ID="tu_id_de_chat"
```

---

## 🚀 Comandos y Configuración de Arranque

Sigue estos pasos para configurar y levantar el proyecto en tu entorno local:

### 1. Instalar Dependencias
Instala todas las dependencias del monorepositorio ejecutando en la raíz:
```bash
npm install
```

### 2. Inicializar la Base de Datos con Prisma
Asegúrate de tener tus credenciales de base de datos en `.env`, luego ejecuta:
```bash
# Genera el cliente Prisma en base al esquema definido
npm run db:generate

# Empuja las tablas del esquema directamente a tu base de datos
npm run db:push

# Siembra la base de datos (crea las tiendas y limpia productos anteriores)
npx prisma db seed
```

### 3. Ejecutar el Scraper (Worker)
Para compilar y correr el scraper y comenzar a extraer precios reales en vivo:
```bash
# Compila los archivos TypeScript a JavaScript
npm run build:scraper

# Ejecuta el worker en modo local
npm run start:scraper
```
*Nota: El worker se abrirá de manera visible (non-headless) localmente para resolver Cloudflare pasivamente y registrar todos los precios en Supabase.*

### 4. Ejecutar el Panel Web (Frontend)
Para levantar el servidor de desarrollo de Next.js para el panel de control:
```bash
npm run dev:web
```
Una vez iniciado, abre [http://localhost:3000](http://localhost:3000) en tu navegador para ver la interfaz interactiva con el diseño gamer.

---

## 🛠️ Detalle de Componentes y Clases del Scraper

### Interfaz del Scraper (`IScraper`)
Cada tienda soportada implementa obligatoriamente la siguiente estructura para barrer catálogos completos:
```typescript
interface ScrapedProduct {
  name: string;
  url: string;
  price: number;
}

interface IScraper {
  scrapeCatalog(page: Page, catalogUrl: string): Promise<ScrapedProduct[]>;
}
```

### Fábrica de Scrapers (`ScraperFactory`)
Determina dinámicamente qué clase de scraping utilizar basándose en el dominio de la URL del catálogo:
*   `compragamer.com` -> Instancia `CompraGamerScraper` (barre grillas de productos buscando elementos `a.product-card` y limpia centavos).
*   `fullh4rd.com.ar` -> Instancia `FullH4rdScraper` (barre grillas de productos buscando elementos `.results-card` y descarta centavos decimales para evitar distorsión de precios).
