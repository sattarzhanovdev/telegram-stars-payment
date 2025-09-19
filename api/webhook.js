// /api/webhook.js
const BOT_TOKEN = process.env.BOT_TOKEN;
const API = (path) => `https://api.telegram.org/bot${BOT_TOKEN}${path}`;

export const config = {
  api: { bodyParser: { sizeLimit: '2mb' } }
};

export default async function handler(req, res) {
  try {
    const update = req.body || {};

    // A) подтвердить pre_checkout_query (обязательно)
    if (update.pre_checkout_query?.id) {
      await fetch(API('/answerPreCheckoutQuery'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pre_checkout_query_id: update.pre_checkout_query.id, ok: true })
      });
    }

    // B) успешная оплата → выдать доступ
    if (update.message?.successful_payment) {
      const chat_id = update.message.chat.id;
      await fetch(API('/sendMessage'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id, text: 'Платёж получен ✅. Доступ активирован.' })
      });
    }

    res.status(200).end('ok');
  } catch {
    res.status(200).end('ok');
  }
}