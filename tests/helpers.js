// Server tĩnh + trình duyệt dùng chung cho các test
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..', 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };

function serve() {
  return new Promise(resolve => {
    const srv = http.createServer((q, r) => {
      let p = path.join(ROOT, q.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      fs.readFile(p, (e, d) => {
        if (e) { r.writeHead(404); return r.end(); }
        r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || '' });
        r.end(d);
      });
    }).listen(0, () => resolve({ srv, url: `http://localhost:${srv.address().port}/` }));
  });
}

async function openGame(viewport = { width: 1000, height: 900 }) {
  const { srv, url } = await serve();
  let browser;
  try { browser = await chromium.launch(); } catch (e) { srv.close(); throw e; }
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(url);
  await page.waitForFunction(() => typeof start === 'function');
  return { page, errors, close: async () => { await browser.close(); srv.close(); } };
}

module.exports = { ROOT, openGame };
