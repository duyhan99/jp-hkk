#!/usr/bin/env python3
"""Đối chiếu cách đọc của public/js/data/vocab.js với JMdict (dạng JSON của scriptin/jmdict-simplified).
Chạy: python3 tools/check-vocab.py đường/dẫn/jmdict-eng-*.json [thư mục chứa n1.csv…n5.csv]
Tham số thứ hai (tùy chọn) là danh sách JLPT của Jonathan Waller, dạng CSV từ GitHub stephenmk/yomitan-jlpt-vocab
(thư mục original_data): in thêm các từ được xếp cấp khác với danh sách đó."""
import csv, json, re, sys
from pathlib import Path

src = (Path(__file__).resolve().parent.parent / 'public/js/data/vocab.js').read_text(encoding='utf-8')
rows = [l.split('|') for l in src.splitlines() if re.match(r'^[^\s/|]+\|[^|]*\|[^|]+', l)]
words = [(r[0], r[1] or r[0]) for r in rows]
hira = lambda s: ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in s)
known = {}
for w in json.load(open(sys.argv[1], encoding='utf-8'))['words']:
    kana = {hira(k['text']) for k in w['kana']}
    for k in w['kanji'] + w['kana']:
        known.setdefault(k['text'], set()).update(kana)
bad = 0
for jp, kana in words:
    # cho phép tiền tố お/ご và đuôi する không có mục từ riêng
    forms = [(jp, kana)] + ([(jp[1:], kana[1:])] if jp[0] in 'おご' else []) + ([(jp[:-2], kana[:-2])] if jp.endswith('する') else [])
    if not any(hira(k) in known.get(j, ()) for j, k in forms):
        bad += 1; print(f'KHÔNG KHỚP {jp} / {kana}: JMdict có {sorted(known.get(jp, []))[:6]}')
print(f'{len(words)} từ, {bad} không khớp')

if len(sys.argv) > 2:
    level = {}
    for n in (1, 2, 3, 4, 5):  # từ có ở nhiều cấp thì lấy cấp dễ nhất
        for r in list(csv.reader(open(Path(sys.argv[2]) / f'n{n}.csv', encoding='utf-8')))[1:]:
            for k in r[1].split('/'): level[(r[2], k.strip())] = level[r[2] or k.strip()] = n
    lv, diff = 0, {}
    for l in src.splitlines():
        m = re.match(r"^  \['\w+', '[^']+', '[^']+', (\d), `$", l)
        if m: lv = int(m.group(1)); continue
        r = l.split('|')
        if lv and len(r) >= 3 and not l.startswith(' '):
            n = level.get((r[0], r[1] or r[0])) or level.get(r[0])
            if n != lv: diff.setdefault(f'ở đây N{lv}, danh sách ghi ' + (f'N{n}' if n else 'không có'), []).append(r[0])
    for k, ws in sorted(diff.items()): print(f'{k}: {" ".join(ws)}')
