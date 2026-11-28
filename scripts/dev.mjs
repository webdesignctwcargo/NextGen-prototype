import { createServer } from 'node:http';
import worker from '../dist/server/index.js';
createServer(async (incoming, outgoing) => {
  const body = [];
  for await (const chunk of incoming) body.push(chunk);
  const request = new Request(`http://${incoming.headers.host}${incoming.url}`, {
    method: incoming.method,
    headers: incoming.headers,
    ...(body.length ? { body: Buffer.concat(body) } : {})
  });
  const response = await worker.fetch(request, {});
  outgoing.writeHead(response.status, Object.fromEntries(response.headers));
  outgoing.end(Buffer.from(await response.arrayBuffer()));
}).listen(Number(process.env.PORT || 4173), '0.0.0.0');
