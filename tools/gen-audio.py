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
SPEED_UNIT, SPEED_WORD = 0.85, 0.9
VOICE_CREDIT = 'VOICEVOX:四国めたん'

def to_kata(s):
    return ''.join(chr(ord(c) + 0x60) if 'ぁ' <= c <= 'ゖ' else c for c in s)

# Chữ không có trong ký hiệu kana của VOICEVOX nhưng phát âm trùng chữ khác
SAME_SOUND = {'ぢ': 'じ', 'づ': 'ず', 'を': 'お', 'ぢゃ': 'じゃ', 'ぢゅ': 'じゅ', 'ぢょ': 'じょ'}

# Từ mà trình đọc văn bản đọc sai (は bị hiểu là trợ từ → "wa"; つかう bị đọc "tsukaa"): ép đọc theo ký hiệu kana, có dấu trọng âm (')
WORD_KANA = {'はは': "ハ'ハ", 'つかう': "ツカウ'"}

def norm(r):  # dạng dài âm: ウ sau hàng オ đọc như オ (きょう = キョオ) → coi là khớp
    return ''.join('オ' if c == 'ウ' and i and r[i - 1] in 'オコゴソゾトドノホボポモヨロヲョ' else c for i, c in enumerate(r))

def fname(text):
    return hashlib.sha1(text.encode('utf-8')).hexdigest()[:10] + '.mp3'

def main():
    from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile
    vv = Path(os.environ.get('VOICEVOX_DIR', '/home/user/vv-work/vv'))
    ort = Onnxruntime.load_once(filename=str(next((vv / 'onnxruntime').glob('*/lib/libvoicevox_onnxruntime.so*'))))
    syn = Synthesizer(ort, OpenJtalk(vv / 'dict' / 'open_jtalk_dic_utf_8-1.11'))
    with VoiceModelFile.open(vv / 'models' / '0.vvm') as m:
        syn.load_voice_model(m)

    texts = json.load(open(ROOT / 'tools' / 'audio-texts.json', encoding='utf-8'))
    force = '--force' in sys.argv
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

    def synth(text, kana_mode, speed):
        if text in WORD_KANA: q = syn.create_audio_query_from_kana(WORD_KANA[text], STYLE_ID)
        elif kana_mode: q = syn.create_audio_query_from_kana(to_kata(SAME_SOUND.get(text, text)) + "'", STYLE_ID)
        else: q = syn.create_audio_query(text, STYLE_ID)
        q.speed_scale = speed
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

    jobs = [(u, True, SPEED_UNIT) for u in texts['units']] + [(w, False, SPEED_WORD) for w in texts['words']]
    for i, (text, kana_mode, speed) in enumerate(jobs, 1):
        dst = OUT / fname(text)
        if not kana_mode:  # kiểm tra cách đọc của từ khớp với chữ viết (bắt lỗi kiểu は → ワ)
            _, got = synth(text, False, speed)
            exp = expected_reading(text)
            if norm(got) != norm(exp):
                problems.append((text, got, exp))
        if force or not dst.exists():
            wav, _ = synth(text, kana_mode, speed)
            to_mp3(wav, dst)
        files[text] = dst.name
        if i % 50 == 0: print(f'{i}/{len(jobs)}', flush=True)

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
