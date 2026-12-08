"""この作品用の新規 BGM と効果音を合成する: python audio/bgm.py → audio/bgm.wav（固定の種。課金なし）
空の吹き出しに言葉が一つずつ入る、乾いた前への足取り。116BPM、F major。
乾いた打楽器（リムと木の打音・短いキック）、裏拍を刻む輪郭のある低音、短いピアノの刻み、薄いパッド。
打楽器・低音・効果音の部品は前作の合成部品を使い、調、進行、テンポ、編成、段の配置はこの作品用に組んだ
（前作は 128BPM・E minor の四つ打ちとプラック、その前は 120BPM・D major のマリンバ）。
04 の「言う」で一段上げ、07 の三語でさらに上げる。08 は「本物になります」へ向けて開く。
空の吹き出しが残るところで解決の和音にしない。エンドロゴの終わりまで覆い、ロゴの終了で収める。
曲: F major。
  A（歩く）: Fmaj9 – Gm7 – Am7 – B♭maj7   B（開く）: B♭maj7 – C6 – Dm9 – C/E   C（留まる）: Dm9 – B♭maj7 – Gm9 – C7sus
"""
import json
import wave
from pathlib import Path

import numpy as np
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
ROOT = Path(__file__).resolve().parents[1]
tl = json.loads((ROOT / 'src' / 'timeline.json').read_text())
S = {}
acc = 0.0
for c in tl['cuts']:
    S[c['id']] = acc
    acc += c['beats'] * 60 / tl['bpm']
LOGO = acc
TOTAL = acc + tl['logoDur']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(20261207)
BEAT = 60 / tl['bpm']
Q = BEAT / 4  # 16分音符

mus = np.zeros((N, 2))
drm = np.zeros((N, 2))
sfx = np.zeros((N, 2))
duck = np.ones(N)


def put(buf, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i < 0 or i >= N:
        return
    n = min(len(sig), N - i)
    l = np.cos((pan + 1) * np.pi / 4)
    r = np.sin((pan + 1) * np.pi / 4)
    buf[i : i + n, 0] += sig[:n] * gain * l * 1.414
    buf[i : i + n, 1] += sig[:n] * gain * r * 1.414


def tt(d):
    return np.arange(int(d * SR)) / SR


def lp(x, f, order=2):
    return sosfilt(butter(order, min(f, SR * 0.45), 'low', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x)


def bp(x, a, b):
    return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)


def env(d, a=0.004, r=0.04):
    t = tt(d)
    e = np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
    return np.clip(e, 0, 1)


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---- 楽器（乾いた打楽器・短いピアノ・輪郭のある低音） ----
def kick(g=1.0):
    t = tt(0.28)
    f = 48 + 105 * np.exp(-t * 42)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 13)
    x += 0.22 * hp(rng.standard_normal(len(t)), 2800) * np.exp(-t * 240)
    return x * g


def rim(g=1.0):
    t = tt(0.065)
    x = np.sin(2 * np.pi * 1820 * t) * np.exp(-t * 105) + 0.55 * np.sin(2 * np.pi * 860 * t) * np.exp(-t * 75)
    x += 0.45 * hp(rng.standard_normal(len(t)), 3200) * np.exp(-t * 280)
    return x * g * 0.52


def wood(m=78, g=1.0):
    t = tt(0.11)
    f = mtof(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 52) + 0.3 * np.sin(2 * np.pi * f * 2.71 * t) * np.exp(-t * 95)
    x += 0.18 * bp(rng.standard_normal(len(t)), 1600, 5200) * np.exp(-t * 300)
    return x * g * 0.45


def hat(open_=False):
    d = 0.18 if open_ else 0.045
    t = tt(d)
    return hp(rng.standard_normal(len(t)), 7800) * np.exp(-t * (18 if open_ else 90)) * 0.42


def piano(m, d=0.45, bright=0.8):
    """短いフェルト寄りピアノ（立ち上がり明瞭・余韻は短く歯切れ良い）"""
    t = tt(d)
    f = mtof(m)
    # ハンマー打鍵ノイズ + 基音と倍音の自然な減衰
    x = (
        1.0 * np.sin(2 * np.pi * f * t) * np.exp(-t * 5.2)
        + 0.42 * bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 9.5)
        + 0.18 * bright * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 15.0)
        + 0.08 * bright * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 22.0)
    )
    hammer = bp(rng.standard_normal(len(t)), 1200, 4200) * np.exp(-t * 180) * 0.14
    return (x + hammer) * env(d, 0.003, 0.05) * 0.28


def bass(m, d=0.22):
    """輪郭のあるクリーンベース"""
    t = tt(d)
    f = mtof(m)
    x = np.sin(2 * np.pi * f * t) + 0.45 * lp(2 * ((f * t) % 1) - 1, 480) + 0.2 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 10)
    return x * np.exp(-t * 3.8) * env(d, 0.005, 0.035) * 0.56


def bell(m, d=1.3):
    t = tt(d)
    f = mtof(m)
    x = np.sin(2 * np.pi * f * t) + 0.42 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6.5) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 11)
    return x * np.exp(-t * 3.2) * env(d, 0.002, 0.12) * 0.23


def whoosh(d=0.55, f0=450, f1=4800):
    n = int(d * SR)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    seg = 24
    for k in range(seg):
        a = k * n // seg
        b = (k + 1) * n // seg
        fc = f0 * (f1 / f0) ** (k / (seg - 1))
        out[a:b] = bp(x, fc * 0.6, fc * 1.5)[a:b]
    e = np.sin(np.pi * np.arange(n) / n) ** 1.5
    return out * e * 0.46


def impact(g=1.0):
    t = tt(0.95)
    f = 42 + 88 * np.exp(-t * 15)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5.0)
    x += 0.42 * lp(rng.standard_normal(len(t)), 1600) * np.exp(-t * 18)
    x += 0.16 * hp(rng.standard_normal(len(t)), 5000) * np.exp(-t * 34)
    return x * g * 0.85


def thud(g=1.0):
    t = tt(0.24)
    f = 62 + 115 * np.exp(-t * 42)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18) + 0.26 * lp(rng.standard_normal(len(t)), 2200) * np.exp(-t * 65)) * g * 0.65


def pop_bubble(g=1.0):
    """吹き出しが一塊で弾み出る音"""
    t = tt(0.18)
    f = 340 + 420 * (1 - np.exp(-t * 35))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22)
    return x * env(0.18, 0.004, 0.04) * g * 0.42


def glide(d, m0, m1, g=1.0):
    t = tt(d)
    k = t / d
    f = mtof(m0 + (m1 - m0) * (k * k * (3 - 2 * k)))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.18 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return x * env(d, 0.05, min(0.28, d * 0.4)) * 0.12 * g


def marimba(m, d=0.42, bright=0.8):
    """マリンバ風の短い音（木の打音＋4 倍音の速い減衰）"""
    t = tt(d)
    f = mtof(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 7.5) + 0.34 * bright * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 26) + 0.10 * bright * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t * 60)
    knock = bp(rng.standard_normal(len(t)), 900, 3200) * np.exp(-t * 260) * 0.12
    return (x + knock) * env(d, 0.002, 0.05) * 0.30


def flutter(d=0.9):
    """紙の束が崩れて散る音"""
    n = int(d * SR)
    t = np.arange(n) / SR
    x = hp(rng.standard_normal(n), 1800) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (26 - 12 * t / d) * t))) * np.exp(-t * 3.2)
    return lp(x, 9000) * 0.30


def at(cut, t):
    return S[cut] + t


WORDS = json.loads((ROOT / 'audio' / 'voice' / 'words.json').read_text())
VOICE = {c['id']: c['voice'] for c in tl['cuts']}


def vt(cut, phrase):
    """声の語の時刻（全体の秒）。src/timeline.ts の vt と同じ引き方"""
    chars = WORDS[cut]['chars']
    i = ''.join(c[0] for c in chars).find(phrase)
    if i < 0:
        raise SystemExit(f'声に「{phrase}」が無い（{cut}）')
    return S[cut] + VOICE[cut] + chars[i][1]





def pluck(m, d=0.3, bright=1.0):
    """鍵盤の短いプラック（鋸波を速く閉じるフィルター）"""
    t = tt(d)
    f = mtof(m)
    saw = 2 * ((f * t) % 1) - 1 + 0.5 * (2 * ((f * 1.004 * t) % 1) - 1)
    x = np.zeros_like(t)
    # フィルターの開きを 4 区間で近似
    for k, (a, b) in enumerate(((0, 0.03), (0.03, 0.08), (0.08, 0.16), (0.16, d))):
        i0, i1 = int(a * SR), min(len(t), int(b * SR))
        if i1 > i0:
            x[i0:i1] = lp(saw, [5200, 2600, 1300, 700][k] * bright)[i0:i1]
    return x * np.exp(-t * 9) * env(d, 0.002, 0.04) * 0.2


def pad(ms, d):
    t = tt(d)
    x = np.zeros_like(t)
    for m in ms:
        f = mtof(m)
        for det in (-0.12, 0.0, 0.11):
            ff = f * 2 ** (det / 12)
            x += 2 * ((ff * t + hash_phase(m, det)) % 1) - 1
    return lp(x, 1500) * env(d, 0.08, 0.2) * 0.035


def hash_phase(m, det):
    return (np.sin(m * 12.9898 + det * 78.233) * 43758.5453) % 1


def sub(m, d=0.2):
    t = tt(d)
    return np.sin(2 * np.pi * mtof(m) * t) * env(d, 0.004, 0.05) * np.exp(-t * 2.5) * 0.7


def riser(d=1.6, f0=300, f1=6000):
    n = int(d * SR)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    seg = 32
    for k in range(seg):
        a, b = k * n // seg, (k + 1) * n // seg
        fc = f0 * (f1 / f0) ** (k / (seg - 1))
        out[a:b] = bp(x, fc * 0.7, fc * 1.4)[a:b]
    return out * (np.arange(n) / n) ** 2.2 * 0.5


def zap(g=1.0):
    """線が点に届く: 短く上がるきらめき"""
    t = tt(0.16)
    f = 1800 + 2600 * (1 - np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * g * 0.22


def snare(g=1.0):
    t = tt(0.2)
    x = 0.6 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) + bp(rng.standard_normal(len(t)), 1500, 8000) * np.exp(-t * 22)
    return x * g * 0.5


FM9 = (41, [57, 60, 64, 67])
GM7 = (43, [58, 62, 65, 69])
AM7 = (45, [60, 64, 67, 72])
BBM7 = (46, [57, 62, 65, 69])
C6 = (48, [57, 60, 64, 67])
DM9 = (38, [57, 60, 64, 65])
CE = (40, [55, 60, 64, 67])
GM9 = (43, [57, 58, 62, 65])
C7S = (36, [58, 60, 65, 67])
SETS = {'A': [FM9, GM7, AM7, BBM7], 'B': [BBM7, C6, DM9, CE], 'C': [DM9, BBM7, GM9, C7S]}

# セクション: (開始秒, 打楽器 0-3, ベース 0-2, 鍵盤 0-2, パッド 0-1, 進行)
SEC = [
    (0.0, 1, 0, 1, 1, 'A'),
    (vt('01', "I don't") - 0.05, 2, 1, 1, 1, 'A'),
    (at('02', 0.0), 2, 1, 1, 1, 'C'),
    (vt('02', '成立') - 0.05, 1, 2, 1, 1, 'C'),
    (vt('02', 'まず') - 0.05, 2, 1, 2, 1, 'A'),
    (at('03', 0.0), 1, 1, 2, 1, 'A'),
    (at('04', 0.0), 2, 1, 1, 1, 'A'),
    (vt('04', '「言う') - 0.05, 3, 1, 2, 1, 'B'),   # 言う: 一段上げる
    (vt('04', 'アドオン') - 0.05, 2, 1, 1, 1, 'B'),
    (at('05', 0.0), 1, 2, 1, 1, 'C'),
    (vt('05', '外した') - 0.05, 2, 1, 1, 1, 'C'),
    (vt('05', '有言') - 0.05, 3, 1, 2, 1, 'A'),
    (at('06', 0.0), 1, 2, 1, 1, 'C'),
    (vt('06', 'はっきり') - 0.05, 2, 1, 2, 1, 'C'),
    (at('07', 0.0), 1, 2, 1, 1, 'C'),
    (vt('07', '渡すとき') - 0.05, 2, 1, 1, 1, 'C'),
    (vt('07', '目的') - 0.05, 3, 1, 2, 1, 'B'),   # 三語: さらに上げる
    (vt('07', '手順') - 0.05, 2, 1, 1, 1, 'C'),
    (at('08', 0.0), 1, 1, 1, 1, 'A'),
    (vt('08', '言葉に') - 0.05, 2, 1, 2, 1, 'A'),
    (vt('08', 'その上で') - 0.05, 1, 2, 1, 1, 'C'),
    (vt('08', '本物') - 0.05, 3, 1, 2, 1, 'B'),   # 本物になる: 開く
    (LOGO - 0.05, 0, 0, 0, 0, 'B'),
]


def sec_at(t):
    cur = SEC[0]
    for s in SEC:
        if t >= s[0] - 1e-6:
            cur = s
    return cur


nb = int(TOTAL / BEAT)
for b in range(nb):
    t = b * BEAT
    if t >= LOGO - 0.05:
        break
    _, dl, bs, pl, pd, st = sec_at(t)
    bar = b // 4
    ib = b % 4
    root, chord = SETS[st][bar % 4]
    if pd and ib == 0:
        put(mus, pad(chord, 4 * BEAT), t, 0.75, 0.0)
    # 短いピアノの刻み（前へ歩く 8 分。段が上がると 16 分の裏が足される）
    if pl > 0:
        line = chord + [chord[0] + 12]
        steps = [0, 2] if pl == 1 else [0, 2, 3]
        for k, q in enumerate(steps):
            m = line[(b * 2 + k) % len(line)] + 12
            put(mus, piano(m, 0.32, 0.7 + 0.2 * (pl - 1)), t + q * Q, 0.75, 0.4 * np.sin(b * 0.7 + k * 1.9))
    # 裏拍の低音
    if bs == 1:
        put(mus, bass(root + 12, 0.17), t + Q * 2, 0.62)
        put(mus, sub(root + 12, 0.17), t + Q * 2, 0.5)
    elif bs == 2:
        put(mus, sub(root + 12, 0.45), t, 0.6)
    # 乾いた打楽器: 短いキック、2・4 のリム、木の打音
    if dl >= 2 or (dl == 1 and ib == 0):
        put(drm, kick(0.75), t, 0.55)
        i = int(t * SR)
        n = int(0.2 * SR)
        if i + n < N:
            duck[i : i + n] = np.minimum(duck[i : i + n], 0.55 + 0.45 * np.linspace(0, 1, n) ** 1.6)
    if dl >= 1 and ib in (1, 3):
        put(drm, rim(1.0), t, 0.55 if dl >= 2 else 0.35, 0.1)
    if dl >= 1:
        put(drm, wood(84 if ib % 2 else 79, 1.0), t + 2 * Q, 0.22, -0.3)
    if dl >= 2:
        put(drm, hat(), t + 3 * Q, 0.1, 0.3)
    if dl == 3:
        put(drm, hat(), t + Q, 0.08, -0.3)
        put(drm, snare(0.6), t, 0.32, 0.05) if ib in (1, 3) else None
        if ib == 3 and bar % 2 == 1:
            put(drm, wood(88, 1.0), t + 3 * Q, 0.25, 0.4)

# ---- 効果音（映像の出来事に同期） ----
TR = ['02', '03', '04', '05', '06', '07', '08']
for c in TR:
    put(sfx, whoosh(0.5), at(c, -0.27), 0.3, rng.uniform(-0.25, 0.25))
# 吹き出しが弾んで出る
POPS = [vt('01', '香港') + 0.15, at('02', 0.05), at('04', 0.25 + 0.55), at('04', 0.42 + 0.55), at('04', 0.6 + 0.55),
        at('06', 0.05), at('06', 0.3), at('07', 0.05), at('03', 0.9)]
for t0 in POPS:
    put(sfx, pop_bubble(1.0), t0, 0.5, rng.uniform(-0.3, 0.3))
# 語が吹き出しに入る（木の打音＋小さな着地）
INTO = [vt('01', "I don't"), vt('02', '言葉'), vt('03', '本当'), vt('05', '有言'), vt('06', '違い'), vt('06', '違い') + 0.22, vt('08', 'そのとき')]
for t0 in INTO:
    put(sfx, wood(81, 1.0), t0, 0.55, 0.2)
    put(sfx, thud(0.8), t0, 0.28)
# 04 の三つの「言う。」（下がいちばん重い）。警報の連呼にはしない
i0 = vt('04', '「言う')
for k, (dt, g) in enumerate(((0, 0.6), (0.24, 0.7), (0.5, 1.0))):
    put(sfx, wood(79 + k * 3, 1.0), i0 + dt, 0.5, -0.3 + k * 0.3)
    put(sfx, thud(1.0), i0 + dt, 0.25 + 0.15 * k)
put(sfx, impact(0.8), i0 + 0.5, 0.3)
# 07 の三語（打つ音）
for ph in ('目的', '作業', '成果物'):
    put(sfx, impact(0.75), vt('07', ph), 0.32)
    put(sfx, wood(76, 1.0), vt('07', ph), 0.45)
put(sfx, riser(1.5), vt('07', '目的') - 1.5, 0.22, 0.0)
put(sfx, riser(1.2), vt('04', '「言う') - 1.2, 0.18, 0.0)
# 決め語の着地
BIG = [vt('01', 'question') + 1.32, vt('02', '出発点'), vt('03', '心地'), vt('06', '違い'), vt('08', '本物')]
for t0 in BIG:
    put(sfx, impact(0.9), t0, 0.34)
SMALL = [vt('02', '成立'), vt('05', '傷が'), vt('07', '渡せません'), vt('08', '気持ち')]
for t0 in SMALL:
    put(sfx, thud(0.9), t0, 0.26)
# 02 外の語が吹き出しの上をかすめる
put(sfx, whoosh(0.7, 2500, 700), vt('02', '言わなくても') + 0.1, 0.24, 0.5)
# 05 痛みが返る（弧を描く矢印。下がる音で、解決しない）
put(sfx, glide(0.9, 67, 58, 0.9), vt('05', '返って') - 0.1, 0.45, 0.3)
# 06 ラックフォーカス
put(sfx, whoosh(2.6, 300, 2400), vt('06', 'それでも'), 0.12, -0.2)
# 08 → ロゴ
put(sfx, whoosh(0.4, 500, 5200), LOGO - 0.4, 0.32, 0.3)
for dt, g in ((0.55, 0.8), (1.25, 0.5), (1.85, 0.3)):
    put(sfx, wood(77, 1.0), LOGO + dt, g, 0.0)
for i in range(5):
    put(sfx, piano(72 + [0, 2, 4, 7, 9][i], 0.5), LOGO + 3.0 + i * 0.2, 0.9, -0.3 + i * 0.15)
for i, m in enumerate((53, 60, 64, 67, 72)):
    put(mus, bell(m + 12, 2.0), LOGO + 4.0 + i * 0.02, 0.24, -0.3 + i * 0.15)
put(mus, sub(41, 1.4), LOGO + 4.0, 0.7)


def reverb(x, d=1.05, wet=0.15):
    n = int(d * SR)
    ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 5.8)[:, None]
    ir = np.stack([hp(lp(ir[:, 0], 5800), 300), hp(lp(ir[:, 1], 5800), 300)], axis=1) * 0.05
    w = np.stack([fftconvolve(x[:, 0], ir[:, 0])[: len(x)], fftconvolve(x[:, 1], ir[:, 1])[: len(x)]], axis=1)
    return x + w * wet


mix = reverb(mus * duck[:, None]) * 0.95 + drm * 0.78 + reverb(sfx, 0.85) * 0.88
mix = mix[: int(TOTAL * SR)]
fo_long = int(1.2 * SR)
mix[-fo_long:] *= np.linspace(1, 0.08, fo_long)[:, None] ** 1.4
fo_end = int(0.35 * SR)
mix[-fo_end:] *= np.linspace(1, 0, fo_end)[:, None] ** 1.8
mix = np.tanh(mix * 1.08) / 1.08
mix /= max(1e-9, np.abs(mix).max())
mix *= 0.9
with wave.open(str(ROOT / 'audio' / 'bgm.wav'), 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print(f'bgm ok {TOTAL:.2f}s (LOGO={LOGO:.2f}s)')
