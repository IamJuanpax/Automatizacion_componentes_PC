# Radar de Hardware 🚀 — Monitoreo y Alertas de Precios ($0 Budget)

**Radar de Hardware** es una solución automatizada y sin costo (Zero-Budget) para monitorear precios de componentes de PC en las principales tiendas de hardware de Argentina (como **Compra Gamer** y **FullH4rd**). El sistema detecta automáticamente ofertas significativas (bajadas de precio mayores al 8%), envía alertas en tiempo real mediante un **Bot de Telegram**, y proporciona un **Panel Web** desarrollado en Next.js para gestionar productos y visualizar el historial de variaciones mediante gráficos interactivos.

---

## 📌 Arquitectura del Proyecto

El proyecto está estructurado como un monorepositorio utilizando **npm Workspaces**, dividido en tres módulos principales:

1. **`prisma/` (Base de Datos & ORM)**: Define el esquema de datos relacional mapeado con PostgreSQL (diseñado para alojarse en **Supabase** de manera gratuita).
2. **`scraper/` (Worker Automatizado)**: Un scraper robusto escrito en TypeScript usando **Playwright** para la navegación y extracción de precios. Está desacoplado mediante el patrón de diseño *Factory*.
3. **`web/` (Panel de Control & Frontend)**: Una interfaz moderna construida en **Next.js** para visualizar las placas de video monitoreadas, ver gráficos de historial de precios y agregar nuevos enlaces para monitorear.

---

## ⚙️ Recursos y Requisitos

Para que este proyecto funcione correctamente, necesitas configurar los siguientes recursos externos y herramientas locales:

### 1. Requisitos Locales
- **Node.js** (v20 o superior recomendado).
- **npm** (v10 o superior).

### 2. Base de Datos (PostgreSQL / Supabase)
El sistema requiere una base de datos PostgreSQL. Puedes crear un proyecto gratuito en [Supabase](https://supabase.com/):
- **DATABASE_URL**: Dirección de conexión del pooler (para Prisma).
- **DIRECT_URL**: Dirección de conexión directa para migraciones.

### 3. Canal de Alertas (Telegram Bot)
Las notificaciones de ofertas se envían usando la API de Bots de Telegram. Sigue estos pasos para configurarlo:
1. En Telegram, inicia una conversación con [@BotFather](https://t.me/BotFather) y envía el comando `/newbot`.
2. Sigue las instrucciones para asignarle un nombre y un usuario. Copia el token de acceso HTTP generado (este será tu `TELEGRAM_BOT_TOKEN`).
3. Para obtener tu ID de chat personal, busca y chatea con [@userinfobot](https://t.me/userinfobot) o [@RawDataBot](https://t.me/RawDataBot). Copia el ID numérico devuelto (este será tu `TELEGRAM_CHAT_ID`).

### 4. Automatización (GitHub Actions)
El scraper está preparado para ejecutarse automáticamente en la nube sin costo mediante GitHub Actions (`.github/workflows/scraper.yml`):
- Se ejecuta mediante un cron cada **4 horas** de manera programada.
- Permite ejecución manual desde la interfaz de GitHub mediante `workflow_dispatch`.
- Requiere configurar los Secrets del repositorio en GitHub (`Settings > Secrets and variables > Actions`) con las mismas variables del archivo `.env`.

---

## 📂 Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto basándote en el archivo `.env.example`:

```env
# Configuración de Base de Datos (Supabase / PostgreSQL)
DATABASE_URL="postgresql://usuario:contraseña@servidor:puerto/base_de_datos?pgbouncer=true"
DIRECT_URL="postgresql://usuario:contraseña@servidor:puerto/base_de_datos"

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
```

### 3. Ejecutar el Scraper (Worker)
Puedes correr el scraper de manera manual o en modo de desarrollo para simular el escaneo:
```bash
# Ejecuta el scraper (compila TypeScript y corre el index.js)
npm run start:scraper
```
*Nota: El script actual en desarrollo simula la obtención de precios (`mocking`) y el envío de la alerta si detecta variaciones superiores al 8%.*

### 4. Ejecutar el Panel Web (Frontend)
Para levantar el servidor de desarrollo de Next.js para el panel de control:
```bash
npm run dev:web
```
Una vez iniciado, abre [http://localhost:3000](http://localhost:3000) en tu navegador para ver la interfaz.

---

## 🛠️ Detalle de Componentes y Clases del Scraper

### Interfaz del Scraper (`IScraper`)
Cada tienda soportada implementa obligatoriamente la siguiente estructura:
```typescript
interface IScraper {
  scrapePrice(page: Page, url: string): Promise<number>;
}
```

### Fábrica de Scrapers (`ScraperFactory`)
Determina dinámicamente qué clase de scraping utilizar basándose en el dominio de la URL:
- Enlaces de `compragamer.com` -> Instancia `CompraGamerScraper` (renderizado por cliente / requiere espera de selectores).
- Enlaces de `fullh4rd.com.ar` -> Instancia `FullH4rdScraper` (renderizado por servidor / extracción rápida).

---

## 📈 Despliegue en Producción
- **Frontend (Web)**: Despliega fácilmente en **Vercel** conectando tu repositorio de GitHub. Configura las variables de entorno `DATABASE_URL` y `DIRECT_URL` en el panel de Vercel.
- **Worker (Scraper)**: Se ejecuta de manera serverless a través de **GitHub Actions** usando las máquinas virtuales gratuitas de GitHub (Ubuntu), automatizado bajo el flujo de trabajo en `.github/workflows/scraper.yml`.
