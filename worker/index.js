import { parseContactPhone } from '../shared/phone.js';
const recipient = 'suphakrit.c@6pl.com';
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
export function emailHtml(data) {
  return `<!doctype html><html lang="th"><meta charset="utf-8"><body style="margin:0;background:#f2f5f8;font:16px/1.8 Arial,Tahoma,sans-serif;color:#0d2342"><main style="max-width:640px;margin:32px auto;background:white;border-radius:12px;overflow:hidden"><header style="padding:28px 32px;background:#0d2342;color:white"><div style="font-size:34px">Next<span style="color:#ff541e">Gen</span></div><div>คำถามเกี่ยวกับบริการจากเว็บไซต์ / Website service inquiry</div></header><section style="padding:32px"><h1 style="font-size:24px;margin:0 0 20px">มีลูกค้าสอบถามบริการ</h1><table style="width:100%;border-collapse:collapse"><tr><td style="padding:10px 0;color:#667285">ชื่อ-นามสกุล / Name</td><td>${escapeHtml(data.name)}</td></tr><tr><td style="padding:10px 0;color:#667285">อีเมล / Email</td><td>${escapeHtml(data.email)}</td></tr><tr><td style="padding:10px 0;color:#667285">เบอร์ติดต่อ / Phone</td><td>${escapeHtml(data.phone)}</td></tr></table><h2 style="font-size:17px;border-top:1px solid #ddd;padding-top:24px">รายละเอียด / Message</h2><div style="white-space:pre-wrap;overflow-wrap:anywhere;background:#f3f5f7;padding:20px;border-left:3px solid #ff541e">${escapeHtml(data.message)}</div><p style="color:#667285;font-size:14px;margin-top:26px">ทีมงานสามารถกด Reply เพื่อตอบกลับไปยังอีเมลลูกค้าได้โดยตรง<br>Use Reply to respond directly to the customer.</p></section></main></body></html>`;
}
function json(data, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}
async function inquiry(request, env) {
  if (request.method !== 'POST') return json({ error: 'method' }, 405);
  if (request.headers.get('origin') !== new URL(request.url).origin) return json({ error: 'origin' }, 403);
  if (!request.headers.get('content-type')?.includes('application/json')) return json({ error: 'invalid' }, 415);
  if (Number(request.headers.get('content-length')) > 24000) return json({ error: 'invalid' }, 413);
  const raw = await request.text();
  if (raw.length > 20000) return json({ error: 'invalid' }, 413);
  let data;
  try { data = JSON.parse(raw); } catch { return json({ error: 'invalid' }, 400); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return json({ error: 'invalid' }, 400);
  if (data.website) return json({ error: 'invalid' }, 400);
  for (const key of ['name', 'email', 'phone', 'message']) {
    if (typeof data[key] !== 'string') return json({ error: 'invalid' }, 400);
    data[key] = data[key].trim();
  }
  const valid = data.name.length >= 2 && data.name.length <= 150 && !/[\r\n]/.test(data.name)
    && data.email.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(data.email)
    && data.message.length >= 1 && data.message.length <= 5000
    && typeof data.requestId === 'string' && /^[a-f0-9-]{36}$/.test(data.requestId);
  if (!valid) return json({ error: 'invalid' }, 400);
  const phone = parseContactPhone(data.phone, data.country || 'TH');
  if (!phone) return json({ error: 'phone' }, 400);
  data.phone = phone.formatInternational();
  if (!env.RESEND_API_KEY || !env.CONTACT_FROM) return json({ error: 'unconfigured' }, 503);
  try {
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `inquiry-${data.requestId}` },
      body: JSON.stringify({ from: env.CONTACT_FROM, to: [recipient], reply_to: data.email, subject: `NextGen — สอบถามบริการ / Service inquiry — ${data.name}`, html: emailHtml(data), text: `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\n\n${data.message}` }),
      signal: AbortSignal.timeout(15000)
    });
    if (!result.ok) return json({ error: 'delivery' }, 502);
    return json({ sent: true });
  } catch { return json({ error: 'delivery' }, 502); }
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/inquiry') return inquiry(request, env);
    if (url.pathname === '/email-preview') {
      return new Response(emailHtml({ name: 'ลูกค้าตัวอย่าง / Sample Customer', email: 'customer@example.com', phone: '+66 81 000 0000', message: 'ข้อมูลตัวอย่างเพื่อแสดงรูปแบบอีเมล\nต้องการสอบถามบริการนำเข้าเครื่องจักรจากประเทศจีนมายังประเทศไทย กรุณาติดต่อกลับเพื่อแจ้งรายละเอียดและใบเสนอราคา' }).replace('<main ', '<p style="text-align:center;color:#a63816">ตัวอย่างอีเมล • Sample email • 邮件示例<br>ถึง / To: suphakrit.c@6pl.com<br>หัวข้อ / Subject: NextGen — สอบถามบริการ / Service inquiry — Sample Customer</p><main '), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
    }
    if (!['GET', 'HEAD'].includes(request.method)) return new Response('Method not allowed', { status: 405 });
    const asset = assets[url.pathname === '/' ? '/index.html' : url.pathname];
    if (!asset) return new Response('Not found', { status: 404 });
    const bytes = Uint8Array.from(atob(asset.data), character => character.charCodeAt(0));
    return new Response(request.method === 'HEAD' ? null : bytes, { headers: { 'Content-Type': asset.type, 'X-Content-Type-Options': 'nosniff' } });
  }
};
