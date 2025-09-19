// /api/create-stars-invoice.js
import crypto from 'crypto';

const BOT_TOKEN = process.env.BOT_TOKEN; // добавишь в Vercel → Project Settings → Environment Variables
const API = (path) => `https://api.telegram.org/bot${BOT_TOKEN}${path}`;

function checkTelegramSignature(initData) {
  if (!initData) return false;
  const urlParams = new URLSearchParams(initData);
  const hash = urlParams.get('hash');
  urlParams.delete('hash');
  const dataCheckString = [...urlParams.entries()]
    .sort(([a],[b]) => a.localeCompare(b))
    .map(([k,v]) => `${k}=${v}`).join('\n');

  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
  const calcHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');
  return calcHash === hash;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { title, star_count, initData } = req.body || {};
    if (!checkTelegramSignature(initData)) {
      return res.status(401).json({ error: 'Bad signature' });
    }

    const payload = {
      title: title || 'Товар',
      description: 'Покупка цифрового доступа',
      currency: 'XTR',                             // Stars
      star_amount: parseInt(star_count, 10) || 1,  // количество звёзд
      payload: 'order-' + Date.now(),
      provider_token: ''                           // цифровые товары — пусто
    };

    const tgResp = await fetch(API('/createInvoiceLink'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const tgData = await tgResp.json();
    if (!tgData.ok) throw new Error(tgData.description || 'Telegram API error');

    res.status(200).json({ invoice_link: tgData.result });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Server error' });
  }
}