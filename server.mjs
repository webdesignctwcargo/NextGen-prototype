import { createServer } from 'node:http';
import website from './dist/server/index.js';

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '0.0.0.0';
const siteOrigin = process.env.SITE_ORIGIN ? new URL(process.env.SITE_ORIGIN).origin : null;
const server = createServer(async (incoming, outgoing) => {
  try {
    const chunks = [];
    let bodySize = 0;
    for await (const chunk of incoming) {
      bodySize += chunk.length;
      if (bodySize > 24000) {
        outgoing.writeHead(413, { 'Content-Type': 'application/json' });
        outgoing.end(JSON.stringify({ error: 'invalid' }));
        return;
      }
      chunks.push(chunk);
    }
    const origin = siteOrigin || `http://${incoming.headers.host}`;
    const url = new URL(incoming.url, origin);
    const method = incoming.method;
    const options = { method, headers: incoming.headers };
    if (chunks.length && method !== 'GET' && method !== 'HEAD') options.body = Buffer.concat(chunks);
    const response = await website.fetch(new Request(url, options), {
      RESEND_API_KEY: process.env.RESEND_API_KEY,
      CONTACT_FROM: process.env.CONTACT_FROM
    });
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error('Website request failed:', error.message);
    if (!outgoing.headersSent) outgoing.writeHead(500, { 'Content-Type': 'application/json' });
    outgoing.end(JSON.stringify({ error: 'server' }));
  }
});
server.requestTimeout = 30000;
server.headersTimeout = 15000;
server.listen(port, host, () => console.log(`NextGen is listening on ${host}:${port}`));
