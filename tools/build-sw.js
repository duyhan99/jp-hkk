/* Sinh public/sw.js: liệt kê mọi file trong public/ để lưu sẵn (precache) và đặt phiên bản theo nội dung.
   Chạy SAU build:css và build:fonts. Mỗi lần nội dung đổi thì phiên bản đổi → trình duyệt nhận service worker mới. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const PUB = path.join(__dirname, '..', 'public');
const SKIP = new Set(['sw.js', '_headers']);
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (!SKIP.has(path.relative(PUB, p)) && !e.name.endsWith('.map')) files.push(path.relative(PUB, p).split(path.sep).join('/'));
  }
})(PUB);
files.sort();
const hash = crypto.createHash('sha1');
files.forEach(f => { hash.update(f); hash.update(fs.readFileSync(path.join(PUB, f))); });
const version = hash.digest('hex').slice(0, 10);

const sw = `/* Sinh tự động bởi tools/build-sw.js — không sửa tay */
const CACHE = 'kana-${version}';
const PRECACHE = ${JSON.stringify(['./', ...files], null, 1)};

self.addEventListener('install', e => {
  // Không skipWaiting: bản mới chờ người chơi bấm "Tải lại" để không làm gián đoạn ván đang chơi
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('kana-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Ưu tiên bản đã lưu (chạy offline + tải nhanh); thiếu thì lấy mạng. Điều hướng offline luôn trả trang chủ.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit ||
      fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('./') : Response.error())))
  );
});
`;
fs.writeFileSync(path.join(PUB, 'sw.js'), sw);
const kb = files.reduce((a, f) => a + fs.statSync(path.join(PUB, f)).size, 0) / 1024;
console.log(`sw.js: v${version}, ${files.length + 1} mục, ~${kb.toFixed(0)} KB`);
