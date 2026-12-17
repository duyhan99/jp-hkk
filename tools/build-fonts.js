/* Tự host font: chỉ lấy các "lát" (unicode-range) chứa ký tự thực sự dùng trong game.
   Đọc @fontsource/* trong node_modules → public/fonts/*.woff2 + public/css/fonts.css (file sinh ra, không commit). */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), PUB = path.join(ROOT, 'public');
const FONTS = [
  { pkg: 'nunito', family: 'Nunito', variants: [['700', 'normal'], ['800', 'normal'], ['900', 'normal']] },
  { pkg: 'be-vietnam-pro', family: 'Be Vietnam Pro', variants: [['600', 'normal'], ['700', 'normal'], ['800', 'normal'], ['900', 'normal'], ['700', 'italic']] },
  // M PLUS Rounded: chỉ bản 900 (trình duyệt dùng gần nhất cho 800); bỏ Dela Gothic One (chỉ cho vài chữ nổi, có font dự phòng)
  { pkg: 'm-plus-rounded-1c', family: 'M PLUS Rounded 1c', variants: [['900', 'normal']] }
];

// Ký tự thực sự xuất hiện trong mã nguồn + dữ liệu
function collectChars() {
  const set = new Set();
  (function walk(d) {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) { if (!['fonts', 'vendor', 'assets'].includes(f.name)) walk(p); }
      else if (/\.(html|js|css)$/.test(f.name) && !/tailwind\.css$|fonts\.css$|^sw\.js$/.test(f.name)) {
        for (const ch of fs.readFileSync(p, 'utf8')) set.add(ch.codePointAt(0));
      }
    }
  })(PUB);
  for (let c = 32; c < 127; c++) set.add(c);
  return set;
}
function parseRanges(str) {
  return str.split(',').map(s => s.trim().replace(/^U\+/i, '')).map(s => {
    if (s.includes('-')) { const [a, b] = s.split('-'); return [parseInt(a, 16), parseInt(b, 16)]; }
    if (s.includes('?')) return [parseInt(s.replace(/\?/g, '0'), 16), parseInt(s.replace(/\?/g, 'F'), 16)];
    const v = parseInt(s, 16); return [v, v];
  });
}
const hits = (ranges, chars) => ranges.some(([a, b]) => { for (const c of chars) if (c >= a && c <= b) return true; return false; });

const chars = [...collectChars()];
fs.rmSync(path.join(PUB, 'fonts'), { recursive: true, force: true });
fs.mkdirSync(path.join(PUB, 'fonts'), { recursive: true });
let css = '/* Sinh tự động bởi tools/build-fonts.js — không sửa tay */\n', files = 0, bytes = 0;
for (const f of FONTS) {
  const dir = path.join(ROOT, 'node_modules', '@fontsource', f.pkg);
  for (const [w, style] of f.variants) {
    const cssFile = path.join(dir, style === 'italic' ? `${w}-italic.css` : `${w}.css`);
    const src = fs.readFileSync(cssFile, 'utf8');
    for (const m of src.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
      const body = m[1];
      const url = /url\(\.\/files\/([^)]+\.woff2)\)/.exec(body);
      const ur = /unicode-range:\s*([^;]+)/.exec(body);
      if (!url || !ur || !hits(parseRanges(ur[1]), chars)) continue;
      const out = path.join(PUB, 'fonts', url[1]);
      fs.copyFileSync(path.join(dir, 'files', url[1]), out);
      files++; bytes += fs.statSync(out).size;
      css += `@font-face{font-family:'${f.family}';font-style:${style};font-weight:${w};font-display:swap;src:url(../fonts/${url[1]}) format('woff2');unicode-range:${ur[1].trim()}}\n`;
    }
  }
}
fs.writeFileSync(path.join(PUB, 'css', 'fonts.css'), css);
console.log(`fonts: ${files} file, ${(bytes / 1024).toFixed(0)} KB`);
