/* Vẽ icon PWA (củ cải trắng trên nền hồng) thành PNG bằng Playwright. Chạy thủ công: node tools/build-icons.js */
const { chromium } = require('playwright');
const path = require('path');
const OUT = path.join(__dirname, '..', 'public', 'icons');
const DAIKON = `<g transform="translate(60,62) rotate(35) scale(0.95)"><path d="M-12,-34 L-20,-62 L-11,-65 L-4,-36 Z" fill="#8bc353" stroke="#3c3c3c" stroke-width="5" stroke-linejoin="round"/><path d="M2,-36 L14,-64 L23,-59 L9,-33 Z" fill="#8bc353" stroke="#3c3c3c" stroke-width="5" stroke-linejoin="round"/><path d="M-18,-30 C-16,-45 -10,-58 -6,-67 L3,-63 C-2,-52 -6,-40 -8,-29 Z" fill="#a3d96c" stroke="#3c3c3c" stroke-width="5" stroke-linejoin="round"/><path d="M-6,-32 C-2,-46 5,-58 11,-66 L20,-60 C13,-50 6,-39 2,-30 Z" fill="#a3d96c" stroke="#3c3c3c" stroke-width="5" stroke-linejoin="round"/><path d="M5,-28 C12,-39 20,-48 28,-54 L34,-45 C25,-38 17,-30 11,-22 Z" fill="#a3d96c" stroke="#3c3c3c" stroke-width="5" stroke-linejoin="round"/><path d="M-21,-24 C-12,-33 12,-33 21,-24 C27,-12 22,16 6,44 C2,51 -1,56 -4,59 C-7,62 -10,59 -8,54 C-6,49 -9,43 -14,32 C-24,10 -27,-12 -21,-24 Z" fill="#ffffff" stroke="#3c3c3c" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-19,-18 C-10,-26 10,-26 19,-18 C21,-10 20,-2 18,4 Q0,10 -18,4 C-20,-2 -21,-10 -19,-18 Z" fill="#e5f9d0"/></g>`;
// scale: độ lớn củ cải; radius: bo góc (0 = tràn viền, dùng cho maskable/apple)
const html = (scale, radius) => `<body style="margin:0;background:transparent"><svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7fab"/><stop offset="1" stop-color="#f0457f"/></linearGradient></defs>
<rect width="512" height="512" rx="${radius}" fill="url(#g)"/>
<ellipse cx="256" cy="438" rx="${150 * scale}" ry="${14 * scale}" fill="rgba(120,20,60,0.25)"/>
<g transform="translate(256,256) scale(${scale * 3.3}) translate(-60,-60)">${DAIKON}</g></svg></body>`;
(async () => {
  const b = await chromium.launch();
  const jobs = [
    ['icon-512.png', 512, html(1, 112)],
    ['icon-192.png', 192, html(1, 112)],
    ['icon-maskable-512.png', 512, html(0.78, 0)],   // vùng an toàn cho maskable
    ['apple-touch-icon.png', 180, html(0.9, 0)]
  ];
  for (const [name, size, doc] of jobs) {
    const pg = await b.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await pg.setContent(doc.replace('width="512" height="512"', `width="${size}" height="${size}"`));
    await pg.screenshot({ path: path.join(OUT, name), omitBackground: true });
    await pg.close();
  }
  await b.close();
})();
