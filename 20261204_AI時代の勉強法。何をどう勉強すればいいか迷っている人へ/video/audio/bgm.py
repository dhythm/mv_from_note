"""この作品用の新規 BGM と効果音を合成する: python audio/bgm.py → audio/bgm.wav（固定の種。課金なし）
机の上で輪が回り、棒が伸びて沈む、乾いた前への足取り。マリンバ風の短い音、輪郭のある低音、リムとウッド。120BPM。
合成部品（打楽器・低音・効果音）は前作の部品を使い、調、進行、編成、アクセント、効果音の配置はこの作品用に組んだ。
03 で棒が上下に分かれるところで一段上げ、06 で輪が五つになるところでさらに上げる。07 は結びへ向けて開く。
48% にファンファーレは付けない。17% を警報の連呼にしない。エンドロゴの終わりまで覆い、ロゴの終了で収める。
曲: D major / B minor。
  A進行（基礎・反復）: Dmaj9 – Bm7 – Gmaj7 – Asus4(6)
  B進行（速さ・開く）: Gmaj7 – Asus4(6) – Bm7 – Dmaj9
  C進行（定着の穴・下がる）: Bm7 – Gmaj7 – Em9 – F#7sus4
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
rng = np.random.default_rng(20261204)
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




# ---- 進行（D major / B minor） ----
DM9 = (38, [57, 61, 64, 66])
BM7 = (35, [59, 62, 66, 69])
GM7 = (43, [59, 62, 66, 67])
A6S = (45, [57, 62, 64, 66])
EM9 = (40, [55, 59, 62, 66])
FS7S = (42, [59, 61, 64, 66])
SETS = {'A': [DM9, BM7, GM7, A6S], 'B': [GM7, A6S, BM7, DM9], 'C': [BM7, GM7, EM9, FS7S]}

# セクション編成: (開始秒, 打楽器 0-3, ベース 0-2, 旋律の密度 0-2, 和音刻み 0-1, 進行)
SEC = [
    (0.0, 1, 2, 1, 0, 'A'),
    (vt('01', '基礎の積み上げ'), 2, 1, 1, 0, 'A'),
    (vt('01', '反復する型'), 2, 1, 2, 0, 'A'),
    (at('02', 0.0), 1, 2, 1, 0, 'C'),
    (vt('02', '定着しにくい'), 1, 2, 0, 1, 'C'),
    (vt('02', '反復までがセット'), 2, 1, 2, 0, 'A'),
    (at('03', 0.0), 1, 2, 1, 0, 'C'),
    (vt('03', '高校の数学'), 2, 1, 1, 0, 'C'),
    (vt('03', 'よんじゅうはち') - 0.2, 3, 1, 2, 1, 'A'),   # 棒が上下に分かれる: 一段上げる
    (vt('03', 'ところが'), 2, 2, 1, 0, 'C'),
    (vt('03', 'じゅうなな') - 0.1, 3, 1, 2, 1, 'C'),
    (at('04', 0.0), 1, 1, 1, 0, 'A'),
    (vt('04', 'きゅうじゅうきゅう'), 2, 1, 2, 0, 'A'),
    (vt('04', '動かして'), 3, 1, 2, 1, 'A'),
    (vt('04', 'いちじいっく'), 2, 2, 1, 0, 'A'),
    (at('05', 0.0), 1, 2, 1, 0, 'B'),
    (vt('05', '大多数'), 2, 1, 2, 0, 'B'),
    (vt('05', '考えさせれば'), 1, 2, 1, 0, 'C'),
    (vt('05', '今どちら'), 2, 1, 2, 1, 'B'),
    (at('06', 0.0), 2, 1, 1, 0, 'A'),
    (vt('06', 'いちにちで'), 3, 1, 2, 1, 'B'),   # 輪が速くなり五つ: さらに上げる
    (at('07', 0.0), 1, 2, 1, 0, 'A'),
    (vt('07', '回す速さ') - 0.1, 3, 1, 2, 1, 'B'),
    (LOGO - 3.6, 2, 1, 2, 1, 'B'),   # 結びへ開く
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
    _, dl, bs, pl, ky, st = sec_at(t)
    bar = b // 4
    ib = b % 4
    root, chord = SETS[st][bar % 4]
    if ky and ib in (0, 2):
        for off in ((0, 3 * Q) if ib == 0 else (Q, 3 * Q)):
            for i, m in enumerate(chord):
                put(mus, piano(m, 0.34, 0.9), t + off + i * 0.007, 0.48, (i - 1.5) * 0.30)
    if pl > 0:
        # 回る輪: 上へ巡って戻るアルペジオ
        arp = chord + [chord[1] + 12, chord[2] + 12, chord[3] + 12]
        steps = [0, 2] if pl == 1 else [0, 1, 2, 3]
        for k, q in enumerate(steps):
            idx = (b * len(steps) + k) % (2 * len(arp) - 2)
            idx = idx if idx < len(arp) else 2 * len(arp) - 2 - idx
            put(mus, marimba(arp[idx], 0.36, 0.7 + 0.2 * (pl - 1)), t + q * Q, 0.62 if pl == 1 else 0.58, 0.5 * np.sin(b * 0.7 + k * 1.1))
    if bs == 1:
        pat = {0: [(0, root)], 1: [(3 * Q, root + 7)], 2: [(Q, root), (2 * Q, root + 12)], 3: [(2 * Q, root + 7)]}[ib]
        for off, m in pat:
            put(mus, bass(m, 0.22), t + off, 0.92)
    elif bs == 2:
        for off in (0, 2 * Q):
            put(mus, bass(root, 0.15), t + off, 0.66)
    if dl >= 2:
        hits = (0, 2) if dl == 2 else (0, 1, 2, 3)
        if ib in hits:
            put(drm, kick(0.76), t + (3 * Q if (dl == 3 and ib == 1) else 0), 0.62 if dl == 3 else 0.54)
            i = int(t * SR)
            n = int(0.16 * SR)
            if i + n < N:
                duck[i : i + n] = np.minimum(duck[i : i + n], 0.65 + 0.35 * np.linspace(0, 1, n) ** 1.5)
    if dl >= 1 and ib in (1, 3):
        put(drm, rim(), t, 0.56 if dl > 1 else 0.36, 0.16)
    if dl >= 2:
        put(drm, wood(76 if ib % 2 == 0 else 81), t + 2 * Q, 0.30, -0.32)
        if ib in (1, 3):
            put(drm, wood(83), t + 3 * Q, 0.24, 0.34)
    if dl == 3:
        put(drm, hat(), t + Q, 0.10, 0.38)
        put(drm, hat(ib == 3), t + 2 * Q, 0.13 if ib != 3 else 0.16, -0.28)
        put(drm, hat(), t + 3 * Q, 0.08, 0.2)
    elif dl >= 1:
        put(drm, hat(), t + 2 * Q, 0.13, 0.28)

# ---- 効果音（映像の出来事に同期。意味のない飾りの音は入れない） ----
for c in ['02', '03', '04', '05', '06', '07']:
    put(sfx, whoosh(0.5), at(c, -0.24), 0.26, rng.uniform(-0.25, 0.25))
# 決め語の着地（大）
BIG = [at('01', 0.55), vt('01', '基礎の積み上げ') + 0.1,
       vt('02', '反復までがセット') + 0.15,
       vt('03', 'いくらでも') + 0.05, vt('03', 'よんじゅうはち') + 0.45, vt('03', 'じゅうなな') + 0.45,
       vt('04', 'きゅうじゅっパーセント') + 0.15, vt('04', 'もりやはやし') + 0.15,
       vt('05', '手札') - 0.05,
       vt('06', 'いっしゅう回す') + 0.05, vt('06', 'ごかい') + 0.1, vt('06', 'さんじゅうばい') + 0.15,
       vt('07', '昔と同じ') + 0.15, vt('07', '回す速さ') + 0.1, vt('07', 'まず') + 0.15]
for t in BIG:
    put(sfx, impact(0.9), t, 0.36)
SMALL = [vt('01', '反復する型'), vt('01', '机に') + 0.1,
         vt('02', '間違っていません'), vt('02', '定着しにくい') + 0.05,
         vt('03', '高校の数学'), vt('03', '答えをそのまま') + 0.1, vt('03', 'エーアイなしの試験'),
         vt('04', 'にねんほど前'), vt('04', '動かして') + 0.05, vt('04', 'いちじいっく') + 0.05,
         vt('05', '基礎の知識') + 0.1, vt('05', 'ごくわずか'), vt('05', '大多数') + 0.1, vt('05', 'しゅうごうち'), vt('05', '今どちら') + 0.05,
         vt('06', 'いちにちで') + 0.15, vt('06', 'いっかげつ') + 0.1,
         vt('07', '質を落とさず') + 0.05, vt('07', '数を回す'), vt('07', '必ず') + 0.6]
for t in SMALL:
    put(sfx, thud(0.85), t, 0.24)
# 01: 二つの面が滑り込む、輪が回り出す、紙が立つ、ノートの映像の出入り
put(sfx, whoosh(0.6, 2600, 700), at('01', 0.15), 0.16, 0.4)
for i, m in enumerate((62, 66, 69, 74)):
    put(sfx, marimba(m, 0.3), vt('01', '反復する型') - 0.1 + i * 0.07, 0.4, -0.3 + i * 0.2)
put(sfx, wood(70), vt('01', '机に') - 0.05, 0.4, 0.4)
put(sfx, whoosh(0.45, 500, 4600), vt('01', '机に') + 0.05, 0.22, -0.2)
put(sfx, whoosh(0.45, 4600, 500), at('01', 11.0), 0.2, 0.2)
# 02: 輪が途切れる（下がる音）、外の軌道を点が周る
put(sfx, glide(0.7, 59, 50, 0.8), vt('02', '定着しにくい') - 0.05, 0.6, 0.3)
t0 = vt('02', '反復までがセット') + 0.1
for i in range(4):
    put(sfx, wood(81 + (i % 2) * 2), t0 + i * (360 / 420), 0.26, 0.35)
# 03: 基準の線、青が伸びる（上がる）、赤が沈む（下がる）、沈んで止まる
put(sfx, whoosh(0.6, 1200, 4800), at('03', 0.1), 0.14, 0.3)
put(sfx, glide(0.9, 50, 62), vt('03', 'よんじゅうはち') + 0.1, 0.75, 0.25)
put(sfx, glide(1.0, 50, 41), vt('03', 'じゅうなな') + 0.1, 0.8, 0.35)
put(sfx, thud(1.0), vt('03', 'じゅうなな') + 1.05, 0.45)
put(sfx, whoosh(1.2, 600, 3000), at('04', -3.0), 0.12, 0.3)
# 04: 四つの塊、99% で一気に増える、印が巡る、三つの塊へ寄る
for i in range(4):
    put(sfx, wood(64 + i * 3), at('04', 0.25 + i * 0.2), 0.32, -0.3 + i * 0.2)
for i in range(10):
    put(sfx, pop_bubble(0.8), vt('04', 'きゅうじゅうきゅう') + 0.15 + rng.uniform(0, 0.75), 0.22, rng.uniform(-0.5, 0.5))
tu = vt('04', '動かして')
tm = vt('04', 'もりやはやし')
k = 0
while tu + k * 0.2 < tm + 0.6:
    put(sfx, wood([79, 83, 86][k % 3], 0.6), tu + k * 0.2, 0.13, -0.3 + (k % 3) * 0.3)
    k += 1
put(sfx, whoosh(0.8, 3000, 700), tm - 0.1, 0.16, 0.2)
for i in range(3):
    put(sfx, pop_bubble(1.0), tm + 0.4 + i * 0.12, 0.32, -0.3 + i * 0.3)
# 05: 札が出る、扇が開く、灰の札が集まる
put(sfx, whoosh(0.6, 700, 2600), at('05', 0.15), 0.16, 0.3)
put(sfx, flutter(0.8), vt('05', '大多数') + 0.25, 0.42, 0.3)
for i in range(3):
    put(sfx, whoosh(0.35, 3600, 900), vt('05', '考えさせれば') + 0.1 + i * 0.44, 0.1, 0.5)
# 06: 1周目はゆっくり、1日で速く、輪が五つ、30個
put(sfx, wood(69), at('06', 0.5), 0.3, -0.2)
lap = (vt('06', 'ごかい') + 0.2 - (vt('06', 'いちにちで') + 0.25)) / 5
for j in range(5):
    put(sfx, marimba([62, 66, 69, 74, 78][j], 0.35), vt('06', 'いちにちで') + 0.25 + j * lap + lap * 0.7, 0.5, -0.4 + j * 0.2)
for i in range(30):
    put(sfx, pop_bubble(0.6), vt('06', 'さんじゅうばい') + 0.05 + i * 0.03, 0.12, rng.uniform(-0.6, 0.6))
# 07: 回す速さで一気に上がる、新しい輪、めくる映像の出入り、まず1周を描く
put(sfx, glide(0.6, 50, 74), vt('07', '回す速さ') - 0.05, 0.6, 0.3)
put(sfx, whoosh(0.7, 900, 5200), vt('07', '回す速さ') + 0.05, 0.18, -0.3)
put(sfx, wood(74), vt('07', '新しい分野'), 0.3, 0.4)
put(sfx, whoosh(0.45, 500, 4600), vt('07', '興味を') - 0.15, 0.22, -0.2)
put(sfx, flutter(1.2), vt('07', '興味を') + 0.2, 0.3, 0.3)
put(sfx, whoosh(0.45, 4600, 500), vt('07', 'まず') - 0.4, 0.2, 0.2)
for i, m in enumerate((62, 66, 69, 73, 74, 78, 81, 86)):
    put(sfx, marimba(m, 0.4), vt('07', 'まず') + 0.25 + i * 0.17, 0.42, -0.4 + i * 0.1)
put(sfx, whoosh(0.4, 500, 5200), LOGO - 0.4, 0.3, 0.3)
# エンドロゴ: o の着地とバウンド、.work の一文字ずつ、完成の和音（ロゴの終わりまで覆う）
for dt, g in ((0.55, 0.8), (1.25, 0.5), (1.85, 0.3)):
    put(sfx, wood(76, 1.0), LOGO + dt, g, 0.0)
for i in range(5):
    put(sfx, marimba(74 + [0, 2, 4, 7, 9][i], 0.4), LOGO + 3.0 + i * 0.2, 0.55, -0.3 + i * 0.15)
for i, m in enumerate((50, 57, 62, 66, 69)):
    put(mus, bell(m + 12, 2.0), LOGO + 4.0 + i * 0.02, 0.24, -0.3 + i * 0.15)
put(mus, bass(38, 1.4), LOGO + 4.0, 0.7)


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
