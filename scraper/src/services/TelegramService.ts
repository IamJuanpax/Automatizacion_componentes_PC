export class TelegramService {
  private readonly botToken: string;
  private readonly chatId: string;

  constructor() {
    this.botToken = process.env.TELEGRAM_BOT_TOKEN || '';
    this.chatId = process.env.TELEGRAM_CHAT_ID || '';
  }

  async sendOfferAlert(productName: string, oldPrice: number, newPrice: number, discount: number, url: string) {
    if (!this.botToken || !this.chatId) {
      console.warn('Telegram credentials not configured. Skipping alert.');
      return;
    }

    const text = `🚨 *¡OFERTA DETECTADA!* 🚨\n\nComponente: ${productName}\nPrecio Anterior: $${oldPrice}\nPrecio Nuevo: $${newPrice}\nDescuento: ${discount.toFixed(2)}%\n\nVer publicación: [Link](${url})`;

    const endpoint = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
    
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: this.chatId,
          text,
          parse_mode: 'Markdown'
        })
      });
      
      if (!response.ok) {
        console.error('Error enviando mensaje a Telegram:', await response.text());
      }
    } catch (err) {
      console.error('Fetch error en TelegramService:', err);
    }
  }
}
