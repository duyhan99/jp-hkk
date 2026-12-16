/* Xuất ảnh nền tĩnh từ chính code vẽ canvas trong public/js/draw/scenery.js
   Chạy:  node tools/bake-scenery.js      (cần Playwright: npm i -D playwright)
   Màn 2/3 (ảnh cố định 880×400):
     public/assets/stage2-bg.webp  núi → sông → bờ kè → bãi cỏ (trời để trống)
     public/assets/stage2-fg.webp  nhà tranh + 3 cây (không có khói)
   Màn 1 (dải lặp, cuộn ngang theo camera):
     public/assets/stage1-mountains.webp  rộng 460  (chu kỳ lặp của dãy núi)
     public/assets/stage1-bushes.webp     rộng 1020 (3 chu kỳ 340: khớp 3 bảng màu hoa)
   Phần chuyển động (mây, sóng, khói, củ cải đung đưa) vẫn vẽ bằng canvas lúc chơi. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');

const root = path.join(__dirname, '..', 'public');
const SCALE = 1.5; // 1320×600: khớp giới hạn DPR 1.5 của canvas (core.js) nên dán 1:1, không phải thu nhỏ mỗi khung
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
    // Dải lặp: vẽ các phần tử lân cận sang hai bên rồi cắt theo khung, để mép trái/phải khớp nhau
    const tile = (w, h, draw) => {
      const c = document.createElement('canvas');
      c.width = w * scale; c.height = h * scale;
      const x = c.getContext('2d');
      x.scale(scale, scale);
      x.beginPath(); x.rect(0, 0, w, h); x.clip();
      T = 0;
      draw(x);
      return c.toDataURL('image/webp', 0.92);
    };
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
      }),
      'stage1-mountains': tile(460, 330, x => {
        for (let m = -1; m <= 1; m++) drawIrasutoyaMountain(x, m * 460 + 180, GY, 0.88);
      }),
      'stage1-bushes': tile(1020, 330, x => {
        for (let w = -1; w <= 3; w++) {
          const b = w * 340, v = ((w % 3) + 3) % 3;
          drawFlowerBush(x, b + 18, GY, 0.66, v);
          drawBushSimple1(x, b + 90, GY, 0.72);
          drawFlowerBush(x, b + 162, GY, 0.7, v + 1);
          drawSakuraTree(x, b + 230, GY, 0.78);
          drawBushSimple1(x, b + 298, GY, 0.64);
        }
      })
    };
  }, SCALE);

  for (const [name, url] of Object.entries(out)) {
    const buf = Buffer.from(url.split(',')[1], 'base64');
    const file = path.join(root, 'assets', name.startsWith('stage1-') ? `${name}.webp` : `stage2-${name}.webp`);
    fs.writeFileSync(file, buf);
    console.log(path.relative(process.cwd(), file), (buf.length / 1024).toFixed(1) + ' KB');
  }
  await browser.close(); srv.close();
})();
