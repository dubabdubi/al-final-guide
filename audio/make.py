# 섹션마다 MP3 + 문단 시각(times.js) 만들기: python audio/make.py [목소리] [높낮이 예: -20Hz]  (pip install edge-tts)
# 목소리: ko-KR-SunHiNeural(여), ko-KR-InJoonNeural(남), ko-KR-HyunsuMultilingualNeural(남)
import asyncio, re, sys, pathlib
from html.parser import HTMLParser
import edge_tts

VOICE = sys.argv[1] if len(sys.argv) > 1 else 'ko-KR-SunHiNeural'
ROOT = pathlib.Path(__file__).resolve().parent.parent

# 기호를 말로 (위에서부터 차례로 바꿈)
WORDS = [(r'O\(([^)]*)\)', r'빅오 \1'), (r'Ω\(([^)]*)\)', r'빅오메가 \1'), (r'Θ\(([^)]*)\)', r'세타 \1'),
  (r'logk\(n/M\)', '로그 케이의 엠 분의 엔'), (r'logk', '로그 케이'), (r'mlogm', '엠 로그 엠'), (r'mlogn', '엠 로그 엔'),
  (r'nlog²n', '엔 로그 제곱 엔'), (r'nlogn', '엔 로그 엔'), (r'log n!', '로그 엔 팩토리얼'), (r'n!', '엔 팩토리얼'), (r'logn', '로그 엔'), (r'log n', '로그 엔'),
  (r'k²n', '케이 제곱 엔'), (r'n²', '엔 제곱'), (r'n³', '엔 세제곱'), (r'2ⁿ', '2의 엔 제곱'),
  (r'n\(n-1\)/2', '엔 곱하기 엔 빼기 1, 나누기 2'), (r'2n-3', '2엔 빼기 3'), (r'n-([12])', r'엔 빼기 \1'),
  (r'd\(n\+r\)', '디 곱하기, 엔 더하기 알'), (r'(?<![A-Za-z])nC(?![A-Za-z])', '엔 씨'), (r'(?<![A-Za-z])mn(?![A-Za-z])', '엠 엔'), (r'(?<![A-Za-z])nm(?![A-Za-z])', '엔 엠'), (r'(?<![A-Za-z])nk(?![A-Za-z])', '엔 케이'),
  (r'\[([^\]]*)\]', r' \1 '), (r'Ak ', '에이 케이 '), (r'A0', '에이 영'), (r'A1', '에이 일'), (r'·', ', '), (r'0-1', '영일'),
  (r'NP-완전', 'NP 완전'), (r'(?<![A-Za-z])n(?![A-Za-z])', '엔'), (r'(?<![A-Za-z])k(?![A-Za-z])', '케이'), (r'(?<![A-Za-z])m(?![A-Za-z])', '엠'), (r'(?<![A-Za-z])K(?![A-Za-z])', '케이'), (r'(?<![A-Za-z])d(?![A-Za-z])', '디'), (r'MST', '엠에스티'), (r'TSP', '티에스피'), (r'DP', '디피')]

class P(HTMLParser):  # section 안의 h2·h3·p 글만 모음 (표·그림·버튼 제외)
    def __init__(s):
        super().__init__(); s.secs = {}; s.cur = None; s.buf = None; s.skip = 0
    def handle_starttag(s, t, a):
        a = dict(a)
        if t == 'section': s.cur = a['id']; s.secs[s.cur] = []
        if t == 'table' or t == 'button': s.skip += 1
        if s.cur and not s.skip and t in ('h2', 'h3', 'p'): s.buf = ['시험 포인트. '] if 'tip' in (a.get('class') or '') else []
    def handle_endtag(s, t):
        if t in ('table', 'button'): s.skip -= 1
        if t in ('h2', 'h3', 'p') and s.buf is not None:
            x = ''.join(s.buf).strip(); s.buf = None
            if x: s.secs[s.cur].append(x if x[-1] in '.!?' else x + '.')
        if t == 'section': s.cur = None
    def handle_data(s, d):
        if s.buf is not None and not s.skip: s.buf.append(d)

def speak(t):
    for a, b in WORDS: t = re.sub(a, b, t)
    return re.sub(r'\s+', ' ', t)

PITCH = sys.argv[2] if len(sys.argv) > 2 else '-10Hz'
sem = asyncio.Semaphore(6)

async def tts(t):  # 문단 하나 → mp3 바이트
    async with sem:
        b = b''
        async for c in edge_tts.Communicate(t, VOICE, pitch=PITCH).stream():
            if c['type'] == 'audio': b += c['data']
        return b

async def main():
    # 문단마다 따로 만들어 이어 붙임 (48kbps 고정 → 길이 = 바이트 × 8 / 48000)
    import json
    p = P(); p.feed((ROOT / 'index.html').read_text(encoding='utf-8'))
    times = {}
    for sid, lines in p.secs.items():
        parts = await asyncio.gather(*(tts(speak(x)) for x in lines))
        t, ts = 0.0, []
        for b in parts: ts.append(round(t, 2)); t += len(b) * 8 / 48000
        (ROOT / 'audio' / f'{sid}.mp3').write_bytes(b''.join(parts))
        (ROOT / 'audio' / f'{sid}.txt').write_text('\n'.join(speak(x) for x in lines), encoding='utf-8')
        times[sid] = ts
        print(sid, len(lines), 'blocks', round(t), 's')
    (ROOT / 'audio' / 'times.js').write_text('const TIMES = ' + json.dumps(times) + ';\n', encoding='utf-8')

asyncio.run(main())
