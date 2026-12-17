#!/usr/bin/env node
/* Sinh public/js/data/kanji-n4.js (Kanji N4) và kiểm tra dữ liệu Kanji.

   Nguồn (tải về một thư mục, KHÔNG nằm trong repo):
     KANJIDIC2_JSON  kanjidic2-all-*.json   (KANJIDIC2 dạng JSON, từ GitHub scriptin/jmdict-simplified, bản phát hành)
     KANJI_DATA_JSON kanji.json             (GitHub davidluzgouveia/kanji-data: danh sách JLPT kiểu mới, trường jlpt_new)
     JMDICT_JSON     jmdict-eng-*.json      (tùy chọn: nếu có thì kiểm tra từng từ ví dụ có trong JMdict với đúng cách đọc)
   Nội dung soạn tay (nghĩa tiếng Việt, nhóm chủ đề, từ ví dụ): tools/kanji-n4-authored.json

   Chạy:  KANJIDIC2_JSON=... KANJI_DATA_JSON=... [JMDICT_JSON=...] node tools/build-kanji.js
   Dữ liệu KANJIDIC2 và JMdict thuộc EDRDG, giấy phép CC BY-SA 4.0 (xem THIRD-PARTY-NOTICES.md). */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const need = n => { if (!process.env[n]) { console.error(`Thiếu biến môi trường ${n}`); process.exit(2); } return process.env[n]; };
const kd = JSON.parse(fs.readFileSync(need('KANJIDIC2_JSON'), 'utf8')).characters;
const lvData = JSON.parse(fs.readFileSync(need('KANJI_DATA_JSON'), 'utf8'));
const authored = JSON.parse(fs.readFileSync(path.join(__dirname, 'kanji-n4-authored.json'), 'utf8'));
const byChar = Object.fromEntries(kd.map(c => [c.literal, c]));
const N = s => s.normalize('NFC').toLowerCase();
const kata2hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const readings = (k, type) => ((byChar[k].readingMeaning || { groups: [] }).groups.flatMap(g => g.readings)).filter(r => r.type === type).map(r => r.value);
// Hán Việt không có trong KANJIDIC2 nhưng đã được xác minh thủ công (ghi rõ lý do)
const HV_EXCEPTIONS = { '着': 'KANJIDIC2 ghi "Khán"; âm Hán Việt thông dụng là "Trước"' };

const n5Src = fs.readFileSync(path.join(ROOT, 'public/js/data/kanji-n5.js'), 'utf8');
const inN5 = new Set([...n5Src.matchAll(/\{ k: '(.)', /g)].map(m => m[1]));
const n4All = Object.keys(lvData).filter(k => lvData[k].jlpt_new === 4).sort();
const n4New = n4All.filter(k => !inN5.has(k));
const errors = [], warns = [];

// 1. Danh sách soạn tay phải khớp đúng danh sách N4 còn thiếu
for (const k of n4New) if (!authored[k]) errors.push(`Thiếu nội dung soạn tay cho ${k}`);
for (const k of Object.keys(authored)) if (!n4New.includes(k)) errors.push(`${k} có trong file soạn tay nhưng không thuộc N4 còn thiếu`);

// 2. Hán Việt phải có trong KANJIDIC2 (trừ ngoại lệ đã ghi rõ)
const checkHv = (k, hv, label) => {
  const vs = readings(k, 'vietnam').map(N);
  if (!vs.length) return warns.push(`${label} ${k}: KANJIDIC2 không có Hán Việt`);
  if (!vs.includes(N(hv))) {
    if (HV_EXCEPTIONS[k] && N(hv) === N('Trước')) return;
    errors.push(`${label} ${k}: Hán Việt "${hv}" không có trong KANJIDIC2 (${readings(k, 'vietnam').join('/')})`);
  }
};

// 3. Đối chiếu cả 102 chữ trong kanji-n5.js (không sửa, chỉ báo)
for (const m of n5Src.matchAll(/\{ k: '(.)', hv: '([^']*)'/g)) checkHv(m[1], m[2], 'N5');

// 4. Sinh N4
const fmtKun = r => r.replace(/\.(.+)$/, '($1)');
const out = [];
for (const k of n4New) {
  const a = authored[k]; if (!a) continue;
  checkHv(k, a.hv, 'N4');
  const on = readings(k, 'ja_on').map(kata2hira).slice(0, 2).join('・');
  const kun = readings(k, 'ja_kun').filter(r => !r.startsWith('-') && !r.endsWith('-')).slice(0, 2).map(fmtKun).join('・');
  out.push({ k, hv: a.hv.toUpperCase(), mean: a.mean, on, kun, g: a.g, lv: 4, w: a.w });
}

// 5. Từ ví dụ phải có trong JMdict với đúng cách đọc
if (process.env.JMDICT_JSON) {
  const jm = JSON.parse(fs.readFileSync(process.env.JMDICT_JSON, 'utf8')).words, idx = new Map();
  const add = (t, r) => { if (!idx.has(t)) idx.set(t, new Set()); idx.get(t).add(r); };
  for (const w of jm) for (const r of w.kana) {
    add(r.text, r.text);
    for (const kj of w.kanji) if (r.appliesToKanji.includes('*') || r.appliesToKanji.includes(kj.text)) add(kj.text, r.text);
  }
  let n = 0;
  for (const e of out) for (const [jp, kana] of e.w) {
    n++;
    if (!idx.has(jp)) errors.push(`${e.k}: từ "${jp}" không có trong JMdict`);
    else if (!idx.get(jp).has(kana)) errors.push(`${e.k}: "${jp}" đọc "${kana}" khác JMdict (${[...idx.get(jp)].join('/')})`);
  }
  console.log(`JMdict: đã kiểm tra ${n} từ ví dụ`);
} else warns.push('Không có JMDICT_JSON: bỏ qua bước kiểm tra từ ví dụ');

warns.forEach(w => console.warn('CẢNH BÁO:', w));
if (errors.length) { errors.forEach(e => console.error('LỖI:', e)); process.exit(1); }

const q = s => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const lines = out.map(e => `  { k: ${q(e.k)}, hv: ${q(e.hv)}, mean: ${q(e.mean)}, on: ${q(e.on)}, kun: ${q(e.kun)}, g: ${q(e.g)}, lv: 4, w: [${e.w.map(([a, b, c]) => `[${q(a)}, ${q(b)}, ${q(c)}]`).join(', ')}] }`);
const header = `/* ============================================================================================
   DỮ LIỆU KANJI N4 (Màn 3) — FILE SINH TỰ ĐỘNG bởi tools/build-kanji.js, không sửa tay
   (sửa nội dung ở tools/kanji-n4-authored.json rồi chạy lại script).
   - Danh sách chữ: cấp JLPT kiểu mới (N4) theo davidluzgouveia/kanji-data (MIT); JLPT không công bố danh sách chính thức.
   - Âm On/Kun và Hán Việt: KANJIDIC2 (EDRDG, CC BY-SA 4.0) https://www.edrdg.org/kanjidic/kanjd2index.html
   - Từ ví dụ được kiểm tra có trong JMdict (EDRDG, CC BY-SA 4.0) với đúng cách đọc.
   - Nghĩa tiếng Việt, nhóm chủ đề và từ ví dụ do dự án soạn, CHƯA được người bản ngữ/giáo viên dò lại.
   Mỗi chữ: k, hv (Hán Việt), mean (nghĩa), on/kun, g (nhóm), lv (cấp), w = [từ, cách đọc, nghĩa]
   ============================================================================================ */
const KANJI_N4 = [
${lines.join(',\n')}
];
`;
fs.writeFileSync(path.join(ROOT, 'public/js/data/kanji-n4.js'), header);
console.log(`Xong: ${out.length} chữ N4 → public/js/data/kanji-n4.js (${(header.length / 1024).toFixed(0)} KB)`);
