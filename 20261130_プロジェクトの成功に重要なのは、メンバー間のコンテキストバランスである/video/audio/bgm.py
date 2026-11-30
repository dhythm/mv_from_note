"""この作品用の新規 BGM と効果音を合成する: python audio/bgm.py → audio/bgm.wav（固定の種。課金なし）
二つの速さが並ぶ、乾いた前への足取り。マリンバ風の短い音、輪郭のある低音、リムとウッド。124BPM。
合成部品（打楽器・低音・効果音）は前作の部品を使い、調、進行、編成、アクセント、効果音の配置はこの作品用に組んだ。
02 で差が開くところで一段上げ、05 で一本が伸びるところは一度細くし、08 は結びへ向けて開く。
高いバーにファンファーレは付けない。エンドロゴの終わりまで覆い、ロゴの終了で収める。
曲: E minor / G major。
  A進行（差・崩れ）: Em9 – Cmaj7 – Am9 – B7sus4
  B進行（支える・前に進める）: Cmaj7 – D6 – Em9 – Gadd9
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
rng = np.random.default_rng(20261130)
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




# ---- 進行（E minor / G major） ----
EM9 = (40, [55, 59, 62, 66])
CM7 = (36, [55, 59, 60, 64])
AM9 = (45, [55, 59, 60, 64])
B7S = (47, [57, 59, 64, 66])
D6 = (38, [57, 59, 62, 66])
GADD9 = (43, [57, 59, 62, 67])
A_SET = [EM9, CM7, AM9, B7S]
B_SET = [CM7, D6, EM9, GADD9]

INS7 = vt('07', '理解して') + 1.1
# セクション編成: (開始秒, 打楽器 0-3, ベース 0-2, 旋律の密度 0-2, 和音刻み 0-1, 進行 A/B)
SEC = [
    (0.0, 1, 2, 1, 0, 'A'),
    (vt('01', '関わり方'), 2, 1, 1, 0, 'A'),
    (vt('01', 'コンテキスト'), 2, 1, 2, 1, 'B'),
    (vt('01', 'バランス'), 3, 1, 2, 1, 'B'),
    (at('02', 0.0), 2, 2, 1, 0, 'A'),
    (vt('02', 'ごばい'), 3, 1, 2, 1, 'A'),   # 差が開く: 一段上げる
    (vt('02', '時間だけ'), 2, 1, 1, 0, 'A'),
    (vt('02', '主導しよう'), 2, 2, 1, 0, 'A'),
    (vt('02', 'その差が'), 3, 1, 2, 1, 'B'),
    (at('03', 0.0), 2, 2, 1, 0, 'B'),
    (vt('03', '能力だけ'), 2, 1, 2, 0, 'A'),
    (vt('03', '見る必要'), 3, 1, 2, 1, 'B'),
    (at('04', 0.0), 1, 1, 1, 0, 'A'),
    (vt('04', '担える'), 2, 1, 2, 1, 'B'),
    (vt('04', '考えです'), 2, 2, 1, 0, 'A'),
    (vt('04', '約よんかげつ'), 3, 1, 2, 1, 'B'),
    (at('05', 0.0), 2, 2, 1, 0, 'A'),
    (vt('05', '引っ張りすぎ'), 1, 1, 1, 0, 'A'),   # 一本が伸びる: 一度細くする
    (vt('05', 'バランスは崩れ'), 1, 2, 1, 0, 'A'),
    (vt('05', '長く走れる'), 3, 1, 2, 1, 'B'),
    (at('06', 0.0), 2, 2, 1, 0, 'A'),
    (vt('06', '経験豊富'), 2, 1, 2, 0, 'A'),
    (vt('06', 'さんばい'), 3, 1, 2, 1, 'A'),
    (vt('06', '能力も含めて'), 3, 1, 2, 1, 'B'),
    (vt('06', '見ます') + 1.2, 2, 2, 1, 0, 'B'),
    (at('07', 0.0), 2, 2, 1, 0, 'A'),
    (INS7, 1, 1, 1, 0, 'A'),
    (vt('07', '無理に'), 3, 1, 2, 1, 'B'),
    (at('08', 0.0), 1, 2, 1, 0, 'A'),
    (vt('08', '前に出る'), 2, 1, 2, 1, 'B'),
    (vt('08', '役割の'), 2, 2, 1, 0, 'B'),
    (vt('08', '前に進める'), 3, 1, 2, 1, 'B'),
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
    root, chord = (A_SET if st == 'A' else B_SET)[bar % 4]
    if ky and ib in (0, 2):
        for off in ((0, 3 * Q) if ib == 0 else (Q, 3 * Q)):
            for i, m in enumerate(chord):
                put(mus, piano(m, 0.34, 0.9), t + off + i * 0.007, 0.50, (i - 1.5) * 0.30)
    if pl > 0:
        arp = chord + [chord[1] + 12, chord[3] + 12]
        steps = [0, 2] if pl == 1 else [0, 2, 3] if ib % 2 == 0 else [1, 2]
        for k, q in enumerate(steps):
            idx = (b * 3 + k * 2 + bar) % len(arp)
            m = arp[idx] + (12 if pl == 2 and (b + k) % 5 == 3 else 0)
            put(mus, marimba(m, 0.40, 0.7 + 0.2 * (pl - 1)), t + q * Q, 0.66 if pl == 1 else 0.74, 0.5 * np.sin(b * 0.9 + k * 1.3))
    if bs == 1:
        pat = {0: [(0, root)], 1: [(3 * Q, root + 7)], 2: [(Q, root), (2 * Q, root + 12)], 3: [(2 * Q, root + 10)]}[ib]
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
for c in ['02', '03', '04', '05', '06', '07', '08']:
    put(sfx, whoosh(0.5), at(c, -0.24), 0.26, rng.uniform(-0.25, 0.25))
# 決め語の着地（大）
BIG = [vt('01', '前に進む'), vt('01', 'バランス') + 0.08,
       vt('02', 'ごばい'),
       vt('03', '見る必要'),
       vt('04', '担える'), vt('04', '約よんかげつ') + 0.12,
       vt('05', '引っ張りすぎ') + 0.05, vt('05', '長く走れる') + 0.1,
       vt('06', '同じコンテキスト'), vt('06', 'さんばい'), vt('06', '見ます'),
       vt('07', '無理に') + 0.05,
       vt('08', '前に進める')]
for t in BIG:
    put(sfx, impact(0.9), t, 0.38)
SMALL = [vt('01', '足を'),
         vt('02', '時間だけ'), vt('02', '得る情報'), vt('02', 'その差が') + 0.25,
         vt('03', 'イチテンゼロが主導'), vt('03', 'ゼロテンニが支える'), vt('03', '能力だけ') + 0.1,
         vt('04', '順番と進行'), vt('04', '考えです'), vt('04', '約よんかげつ') + 0.7,
         vt('05', '前進は'), vt('05', 'バランスは崩れ'), vt('05', '周りが'),
         vt('06', '経験豊富') + 0.1, vt('06', '経験の浅い') + 0.1, vt('06', 'ゼロテンロクで'),
         vt('07', '負担を'), vt('07', '考えています') + 0.5,
         vt('08', '理解して'), vt('08', '見えていない'), vt('08', '前に出る') + 0.05, vt('08', '支えるのか') + 0.05, vt('08', '前に進める') + 0.75]
for t in SMALL:
    put(sfx, thud(0.85), t, 0.26)
# 色の面が差し込む
for t in [vt('01', 'バランス') - 0.12, vt('04', '約よんかげつ') - 0.15, vt('08', '前に出る') - 0.15, vt('08', '支えるのか') - 0.15]:
    put(sfx, whoosh(0.45, 500, 4600), t, 0.24, rng.uniform(-0.3, 0.3))
# インサートの出入り
for t in [vt('01', '関わり方') - 0.05, vt('01', '成否') - 0.6, at('04', -0.4), vt('04', 'ゼロテンイチ') - 0.6, INS7, vt('07', '貢献') - 0.7, vt('08', '役割の') - 0.5, vt('08', '前に進める') - 0.9]:
    put(sfx, whoosh(0.42, 600, 4200), t, 0.2, rng.uniform(-0.25, 0.25))
# 01: 二つの塊が立つ、関わり方の塊が傾く
put(sfx, wood(74), at('01', 0.2), 0.45, 0.2)
put(sfx, wood(74), at('01', 0.3), 0.45, 0.4)
put(sfx, glide(0.6, 62, 55), vt('01', '成否') - 0.3, 0.6, 0.4)
# 02: 日ごとの段（拍ごとに一つ）。札が面ごと替わる
g0 = vt('02', 'ごばい') - 0.25
for i in range(10):
    put(sfx, wood(69 + i, 1.0), g0 + i * BEAT, 0.42, 0.25)
put(sfx, whoosh(0.35, 900, 3800), vt('02', 'その差が'), 0.22, 0.4)
put(sfx, wood(64), vt('02', 'その差が') + 0.5, 0.45, 0.4)
# 03: 二本が立つ
put(sfx, wood(67), at('03', 0.15), 0.4, 0.3)
put(sfx, wood(72), at('03', 0.3), 0.4, 0.4)
# 04: 札が立ち上がって列になる（四つ）
t4 = vt('04', 'ゼロテンイチ') - 0.1
for i in range(4):
    put(sfx, wood(71 + i * 2), t4 + 0.7 + i * 0.12, 0.42, -0.2 + i * 0.15)
# 05: 一本が突き抜ける、戻る、小さな塊が渡る
put(sfx, glide(1.0, 48, 67), vt('05', '引っ張りすぎ') - 0.1, 1.0, 0.3)
put(sfx, glide(0.8, 67, 52), vt('05', '長く走れる') - 0.2, 0.8, 0.3)
put(sfx, wood(76), vt('05', '周りが'), 0.4, -0.2)
put(sfx, wood(79), vt('05', '周りが') + 1.0, 0.4, 0.3)
# 06: 時間の二本と成果の二本が立つ、高い一本、括弧
for ph, m in (('経験豊富', 62), ('経験の浅い', 66), ('ゼロテンロクで', 69)):
    put(sfx, marimba(m, 0.35), vt('06', ph) + 0.1, 0.55, -0.2)
put(sfx, wood(72), vt('06', '能力も含めて') + 0.2, 0.45, 0.4)
put(sfx, wood(81), vt('06', '見ます') + 1.2, 0.35, 0.4)
# 07: ピントが送られる、ひとりと全員が立つ
put(sfx, whoosh(0.9, 2400, 600), vt('07', '無理に') - 0.1, 0.16, 0.3)
for i in range(4):
    put(sfx, wood(70 + i * 2), vt('07', '考えています') + 0.25 + i * 0.09, 0.4, -0.3 + i * 0.2)
# 08: 結び。二つの塊がそろって立つ
for i, m in enumerate((55, 59, 62, 66, 71)):
    put(sfx, bell(m, 2.4), vt('08', '前に進める') + 0.05 + i * 0.03, 0.2, -0.4 + i * 0.2)
put(sfx, wood(74), vt('08', '前に進める') + 1.3, 0.4, 0.3)
put(sfx, wood(74), vt('08', '前に進める') + 1.4, 0.4, 0.5)
put(sfx, whoosh(0.7, 500, 5200), LOGO - 0.7, 0.3, 0.3)
# エンドロゴ: o の着地とバウンド、.work の一文字ずつ、完成の和音（ロゴの終わりまで覆う）
for dt, g in ((0.55, 0.8), (1.25, 0.5), (1.85, 0.3)):
    put(sfx, wood(74, 1.0), LOGO + dt, g, 0.0)
for i in range(5):
    put(sfx, marimba(71 + [0, 3, 5, 7, 10][i], 0.4), LOGO + 3.0 + i * 0.2, 0.55, -0.3 + i * 0.15)
for i, m in enumerate((55, 59, 62, 67, 71)):
    put(mus, bell(m, 2.0), LOGO + 4.0 + i * 0.02, 0.24, -0.3 + i * 0.15)
put(mus, bass(43, 1.4), LOGO + 4.0, 0.7)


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
