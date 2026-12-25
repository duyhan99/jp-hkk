#!/usr/bin/env python3
"""Tạo file mp3 phát âm bằng VOICEVOX (giọng 四国めたん · ノーマル) cho game.

Đầu vào : tools/audio-texts.json  (sinh bởi: node tools/collect-say.js > tools/audio-texts.json)
Đầu ra  : public/audio/<mã>.mp3 và public/audio/manifest.json  (chữ → file)

Cách chạy (chỉ cần khi thêm/sửa chữ; file mp3 được commit nên build/deploy không cần VOICEVOX):
  VOICEVOX_DIR=/đường/dẫn/vv python3 tools/gen-audio.py [--force]
  trong đó $VOICEVOX_DIR có onnxruntime/, dict/open_jtalk_dic_utf_8-1.11/, models/0.vvm
  và Python đã cài `voicevox_core` (xem README mục "Âm thanh").

BẮT BUỘC ghi công khi dùng âm thanh này: "VOICEVOX:四国めたん" (hiển thị trong game, xem README).
"""
import hashlib, json, os, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'audio'
STYLE_ID = 2            # 四国めたん ノーマル
# Thông số giọng (chỉnh bằng tham số dòng lệnh, xem --help). Mặc định = bản đang dùng trong game.
#   speed: tốc độ đọc (1.0 = bình thường; nhỏ hơn = chậm hơn)   intonation: độ nhấn nhá ngữ điệu (1.0 = bình thường; lớn hơn = rõ trọng âm hơn)
#   pitch: cao độ (-0.15…0.15 là vùng nghe tự nhiên)           volume ở build được chuẩn hóa bằng loudnorm nên không chỉnh ở đây
PARAMS = {'speed_unit': 0.95, 'speed_word': 1.0, 'intonation': 1.0, 'pitch': 0.0}
VOICE_CREDIT = 'VOICEVOX:四国めたん'

def to_kata(s):
    return ''.join(chr(ord(c) + 0x60) if 'ぁ' <= c <= 'ゖ' else c for c in s)

# Chữ không có trong ký hiệu kana của VOICEVOX nhưng phát âm trùng chữ khác
SAME_SOUND = {'ぢ': 'じ', 'づ': 'ず', 'を': 'お', 'ぢゃ': 'じゃ', 'ぢゅ': 'じゅ', 'ぢょ': 'じょ'}

# Từ mà trình đọc văn bản đọc sai (は bị hiểu là trợ từ → "wa"; つかう bị đọc "tsukaa"): ép đọc theo ký hiệu kana, có dấu trọng âm (')
WORD_KANA = {'はは': "ハ'ハ", 'つかう': "ツカウ'"}

# Cách đọc đúng nhưng khác chữ viết (は cuối câu chào đọc là "wa", フォー) nên không so theo từng chữ
READ_AS = {'こんにちは': 'コンニチワ', 'こんばんは': 'コンバンワ', 'フォーク': 'フォオク', 'パーティー': 'パアティイ', 'または': 'マタワ'}

def norm(r):  # dạng dài âm: ウ sau hàng オ đọc như オ (きょう = キョオ), イ sau hàng エ đọc như エ (せんせい = センセエ) → coi là khớp
    r = r.replace('ヅ', 'ズ').replace('ヂ', 'ジ')  # phát âm giống nhau
    pre = lambda i, row: i and r[i - 1] in row
    return ''.join('オ' if c == 'ウ' and pre(i, 'オコゴソゾトドノホボポモヨロヲョ') else 'エ' if c == 'イ' and pre(i, 'エケゲセゼテデネヘベペメレ') else c for i, c in enumerate(r))

def fname(text):
    return hashlib.sha1(text.encode('utf-8')).hexdigest()[:10] + '.mp3'

def parse_args():
    import argparse
    ap = argparse.ArgumentParser(description='Tạo mp3 giọng VOICEVOX cho game (xem tools/README hoặc docs/ARCHITECTURE.md).')
    ap.add_argument('--force', action='store_true', help='tạo lại cả file đã có')
    ap.add_argument('--speed-unit', type=float, help='tốc độ âm tiết đơn (mặc định %(default)s)', default=PARAMS['speed_unit'])
    ap.add_argument('--speed-word', type=float, help='tốc độ từ (mặc định %(default)s)', default=PARAMS['speed_word'])
    ap.add_argument('--intonation', type=float, help='ngữ điệu, 1.0 bình thường (mặc định %(default)s)', default=PARAMS['intonation'])
    ap.add_argument('--pitch', type=float, help='cao độ, 0 bình thường (mặc định %(default)s)', default=PARAMS['pitch'])
    ap.add_argument('--style', type=int, default=STYLE_ID, help='id giọng VOICEVOX (2 = 四国めたん ノーマル, 3 = ずんだもん, 8 = 春日部つむぎ, 10 = 雨晴はう); đổi giọng thì phải đổi VOICE_CREDIT')
    ap.add_argument('--out', help='thư mục xuất (mặc định public/audio); dùng để nghe thử trước khi ghi đè')
    ap.add_argument('--only', help='chỉ tạo các chuỗi này, cách nhau bằng dấu phẩy (nghe thử nhanh)')
    return ap.parse_args()

def main():
    global OUT
    a = parse_args()
    PARAMS.update(speed_unit=a.speed_unit, speed_word=a.speed_word, intonation=a.intonation, pitch=a.pitch)
    global STYLE_ID
    STYLE_ID = a.style
    if a.out: OUT = Path(a.out).resolve()
    from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile
    vv = Path(os.environ.get('VOICEVOX_DIR', '/home/user/vv-work/vv'))
    ort = Onnxruntime.load_once(filename=str(next((vv / 'onnxruntime').glob('*/lib/libvoicevox_onnxruntime.so*'))))
    syn = Synthesizer(ort, OpenJtalk(vv / 'dict' / 'open_jtalk_dic_utf_8-1.11'))
    with VoiceModelFile.open(vv / 'models' / '0.vvm') as m:
        syn.load_voice_model(m)

    texts = json.load(open(ROOT / 'tools' / 'audio-texts.json', encoding='utf-8'))
    force = a.force
    if a.only:
        keep = set(a.only.split(','))
        texts = {'vocab': [v for v in texts['vocab'] if v[0] in keep], 'units': [u for u in texts['units'] if u in keep], 'words': [w for w in texts['words'] if w in keep]}
    OUT.mkdir(parents=True, exist_ok=True)
    files, problems = {}, []

    def moras(q):
        return ''.join(m.text for ap in q.accent_phrases for m in ap.moras)

    def expected_reading(w):  # đọc kỳ vọng của từ (Katakana, ー → nguyên âm trước)
        k, out = to_kata(w), []
        vowel = {'ア': 'ア', 'イ': 'イ', 'ウ': 'ウ', 'エ': 'エ', 'オ': 'オ'}
        row = {}
        for v, cs in {'ア': 'アカガサザタダナハバパマヤラワ', 'イ': 'イキギシジチヂニヒビピミリ', 'ウ': 'ウクグスズツヅヌフブプムユル',
                      'エ': 'エケゲセゼテデネヘベペメレ', 'オ': 'オコゴソゾトドノホボポモヨロヲ'}.items():
            for c in cs: row[c] = v
        small = {'ャ': 'ア', 'ュ': 'ウ', 'ョ': 'オ'}
        for c in k:
            if c == 'ー' and out: out.append(small.get(out[-1], row.get(out[-1], 'ー')))
            else: out.append(c)
        return ''.join(out)

    def make_query(text, kana_mode):
        if text in WORD_KANA: q = syn.create_audio_query_from_kana(WORD_KANA[text], STYLE_ID)
        elif kana_mode: q = syn.create_audio_query_from_kana(to_kata(SAME_SOUND.get(text, text)) + "'", STYLE_ID)
        else: q = syn.create_audio_query(text, STYLE_ID)
        return q

    def synth(text, kana_mode, speed, q=None):
        q = q or make_query(text, kana_mode)
        q.speed_scale = speed
        q.intonation_scale = PARAMS['intonation']
        q.pitch_scale = PARAMS['pitch']
        q.pre_phoneme_length, q.post_phoneme_length = 0.05, 0.1
        return syn.synthesis(q, STYLE_ID), moras(q)

    def to_mp3(wav_bytes, dst):
        with tempfile.NamedTemporaryFile(suffix='.wav') as t:
            t.write(wav_bytes); t.flush()
            af = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,'
                  'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,'
                  'loudnorm=I=-18:TP=-2:LRA=7')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t.name, '-af', af, '-ac', '1', '-ar', '24000',
                            '-c:a', 'libmp3lame', '-b:a', '40k', str(dst)], check=True)

    jobs = [(u, True, PARAMS['speed_unit']) for u in texts['units']] + [(w, False, PARAMS['speed_word']) for w in texts['words']]
    for i, (text, kana_mode, speed) in enumerate(jobs, 1):
        dst = OUT / fname(text)
        if not kana_mode:  # kiểm tra cách đọc của từ khớp với chữ viết (bắt lỗi kiểu は → ワ)
            got = moras(make_query(text, False))
            exp = expected_reading(text)
            if norm(got) != norm(exp):
                problems.append((text, got, exp))
        if force or not dst.exists():
            wav, _ = synth(text, kana_mode, speed)
            to_mp3(wav, dst)
        files[text] = dst.name
        if i % 50 == 0: print(f'{i}/{len(jobs)}', flush=True)

    # Từ vựng theo chủ đề: khóa là chữ viết. Đọc theo chữ viết để đúng trọng âm; chữ viết bị đọc khác thì đọc theo kana.
    accent = lambda q: [(''.join(m.text for m in ap.moras), ap.accent) for ap in q.accent_phrases]
    by_kana = []
    for jp, kana in texts.get('vocab', []):
        if jp in files: continue
        q = make_query(jp, False)
        ok = lambda q: norm(moras(q)) == norm(READ_AS.get(kana) or expected_reading(kana))
        if not ok(q) and jp != kana:
            by_kana.append(jp); q = make_query(kana, False)
            if kana in files: files[jp] = files[kana]; continue
        if not ok(q): problems.append((jp, moras(q), expected_reading(kana)))
        if kana in files and kana in texts['words'] and accent(q) == accent(make_query(kana, False)):
            files[jp] = files[kana]; continue   # nghe giống hệt file đã có
        dst = OUT / fname(jp)
        if force or not dst.exists(): to_mp3(synth(jp, False, PARAMS['speed_word'], q)[0], dst)
        files[jp] = dst.name
    if by_kana: print('Từ vựng đọc theo kana:', ' '.join(by_kana))

    # Katakana dùng chung file với Hiragana tương ứng
    for u in texts['units']:
        k = to_kata(u)
        if k != u: files[k] = files[u]
    manifest = {'voice': VOICE_CREDIT, 'v': 1, 'files': dict(sorted(files.items()))}
    (OUT / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

    total = sum(p.stat().st_size for p in OUT.glob('*.mp3'))
    print(f'Xong: {len(set(files.values()))} file mp3, {total/1024:.0f} KB, manifest {len(files)} mục')
    if problems:
        print(f'\nCÁCH ĐỌC KHÔNG KHỚP ({len(problems)}):')
        for t, got, exp in problems: print(f'  {t}: đọc {got} / kỳ vọng {exp}')
    return 0

if __name__ == '__main__':
    sys.exit(main())
