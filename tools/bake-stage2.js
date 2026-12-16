/* Xuất ảnh nền tĩnh của Màn 2/3 từ chính code vẽ canvas trong public/js/draw/scenery.js
   Chạy:  node tools/bake-stage2.js      (cần Playwright: npm i -D playwright)
   Ra:    public/assets/stage2-bg.webp  (núi → sông → bờ kè → bãi cỏ; trời để trống)
          public/assets/stage2-fg.webp  (nhà tranh + 3 cây; không có khói)
   Phần chuyển động (mây, sóng, khói) vẫn vẽ bằng canvas lúc chơi. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');

const root = path.join(__dirname, '..', 'public');
const SCALE = 2; // 1760×800: nét trên màn hình Retina
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => {
  let p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (p.endsWith('/')) p += 'index.html';
  fs.readFile(p, (e, d) => {
    if (e) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d);
  });
}).listen(0);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => { console.error('pageerror:', e.message); process.exit(1); });
  await page.goto(`http://localhost:${srv.address().port}/`);
  await page.waitForFunction(() => IMG_HATAKE.complete && IMG_HATAKE.naturalWidth > 0);

  const out = await page.evaluate(scale => {
    const make = (flags, draw) => {
      const c = document.createElement('canvas');
      c.width = 880 * scale; c.height = 400 * scale;
      const x = c.getContext('2d');
      x.scale(scale, scale);
      Object.assign(BAKE, { skipSky: false, skipClouds: false, skipWaves: false, skipSmoke: false }, flags);
      T = 0;
      draw(x);
      Object.assign(BAKE, { skipSky: false, skipClouds: false, skipWaves: false, skipSmoke: false });
      return c.toDataURL('image/webp', 0.92);
    };
    return {
      bg: make({ skipSky: true, skipClouds: true, skipWaves: true }, x => drawStage2HatakeLandscape(x, GY)),
      fg: make({ skipSmoke: true }, x => {
        drawKayabukiHouse(x, 415, 250, 0.74);
        drawAppleTree(x, 595, 252, 0.72);
        drawGreenTree(x, 735, 252, 0.76);
        drawSakuraTree(x, 275, 250, 0.68);
      })
    };
  }, SCALE);

  for (const [name, url] of Object.entries(out)) {
    const buf = Buffer.from(url.split(',')[1], 'base64');
    const file = path.join(root, 'assets', `stage2-${name}.webp`);
    fs.writeFileSync(file, buf);
    console.log(path.relative(process.cwd(), file), (buf.length / 1024).toFixed(1) + ' KB');
  }
  await browser.close(); srv.close();
})();
