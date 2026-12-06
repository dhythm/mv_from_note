"""この作品用の新規 BGM と効果音を合成する: python audio/bgm.py → audio/bgm.wav（固定の種。課金なし）
発光する網が撃ち出され、線を光が流れる、前へ押し出す電子的な刻み。128BPM の四つ打ち、
鍵盤の短いプラック、拍の裏で押すサブベース、拍に合わせて息をするパッド、遷移前のライザー。
打楽器・低音・効果音の部品は前作の合成部品を使い、調、進行、テンポ、編成、配置はこの作品用に組んだ（前作は 120BPM・D major のマリンバ）。
03 で輪が閉じて「逆に」で燃え上がるところ、06 の「なり得る」、07（米中）の「つながりやすく」で段を上げる。
外の点が冷える所は鳴らしすぎず、解決の和音にしない。エンドロゴの終わりまで覆い、ロゴの終了で収める。
曲: E minor。
  A: Em9 – Cmaj7 – G6 – D6/F#   B（開く）: Cmaj7 – D6 – Em9 – Bm7   C（緊張）: Am9 – Em9 – Bm7 – Cmaj7#11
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
rng = np.random.default_rng(20261206)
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


EM9 = (40, [55, 59, 62, 66])
CM7 = (36, [55, 59, 64, 67])
G6 = (43, [59, 62, 64, 67])
D6F = (42, [57, 62, 66, 71])
D6 = (38, [57, 62, 66, 71])
BM7 = (35, [57, 62, 66, 69])
AM9 = (33, [55, 59, 60, 64])
CM7S = (36, [55, 59, 66, 67])
SETS = {'A': [EM9, CM7, G6, D6F], 'B': [CM7, D6, EM9, BM7], 'C': [AM9, EM9, BM7, CM7S]}

# セクション: (開始秒, 打楽器 0-3, ベース 0-2, プラック 0-2, パッド 0-1, 進行)
SEC = [
    (0.0, 1, 1, 1, 1, 'A'),
    (vt('01', 'ほとんど'), 2, 1, 1, 1, 'A'),
    (vt('01', 'ライン'), 1, 2, 1, 1, 'C'),
    (vt('01', 'つながっていない'), 2, 1, 2, 1, 'C'),
    (at('02', 0.0), 2, 1, 1, 1, 'C'),
    (vt('02', '外にある'), 2, 2, 2, 1, 'C'),
    (at('03', 0.0), 1, 1, 2, 1, 'A'),
    (vt('03', '当たり前'), 3, 1, 2, 1, 'A'),   # 輪が閉じる: 一段上げる
    (vt('03', '依存'), 1, 2, 1, 1, 'C'),
    (vt('03', '逆に') - 0.05, 3, 1, 2, 1, 'B'),  # 燃え上がる
    (at('04', 0.0), 2, 1, 1, 0, 'A'),
    (vt('04', '大きければ'), 1, 2, 1, 1, 'C'),
    (vt('04', '入っていない'), 2, 1, 2, 1, 'C'),
    (at('05', 0.0), 1, 2, 1, 1, 'B'),
    (vt('05', 'アーリーアダプター'), 2, 1, 2, 1, 'B'),
    (at('06', 0.0), 2, 1, 1, 1, 'C'),
    (vt('06', 'あえて'), 3, 1, 2, 1, 'C'),   # なり得る: さらに上げる
    (at('07', 0.0), 1, 2, 1, 1, 'C'),
    (vt('07', 'ほぼ'), 2, 1, 2, 1, 'C'),
    (vt('07', '日本の'), 0, 2, 0, 1, 'C'),   # 見当たらない: 引く
    (vt('07', 'レイヤー'), 2, 1, 1, 1, 'A'),
    (vt('07', 'つながりやすく') - 0.05, 3, 1, 2, 1, 'B'),
    (at('08', 0.0), 1, 2, 1, 1, 'C'),
    (vt('08', 'だからこそ'), 2, 1, 2, 1, 'A'),
    (vt('08', '危機感') - 0.05, 3, 1, 2, 1, 'B'),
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
        put(mus, pad(chord, 4 * BEAT), t, 0.9, 0.0)
    if pl > 0:
        arp = chord + [chord[0] + 12, chord[2] + 12]
        steps = [0, 2] if pl == 1 else [0, 1, 2, 3]
        for k, q in enumerate(steps):
            idx = (b * len(steps) + k * 3) % len(arp)
            put(mus, pluck(arp[idx] + 12, 0.28, 0.8 + 0.25 * (pl - 1)), t + q * Q, 0.55, 0.45 * np.sin(b * 0.9 + k * 1.3))
    if bs == 1:
        for off in (Q * 2,):
            put(mus, sub(root + 12, 0.2), t + off, 0.85)
            put(mus, bass(root + 12, 0.18), t + off, 0.4)
    elif bs == 2:
        put(mus, sub(root + 12, 0.42), t, 0.7)
    if dl >= 2 or (dl == 1 and ib in (0, 2)):
        put(drm, kick(0.8), t, 0.6)
        i = int(t * SR)
        n = int(0.22 * SR)
        if i + n < N:
            duck[i : i + n] = np.minimum(duck[i : i + n], 0.45 + 0.55 * np.linspace(0, 1, n) ** 1.6)
    if dl >= 2 and ib in (1, 3):
        put(drm, snare(0.9 if dl == 3 else 0.7), t, 0.5, 0.05)
    if dl >= 1:
        put(drm, hat(), t + 2 * Q, 0.16, 0.28)
    if dl == 3:
        put(drm, hat(), t + Q, 0.08, -0.3)
        put(drm, hat(), t + 3 * Q, 0.1, 0.35)
        if ib == 3:
            put(drm, hat(True), t + 2 * Q, 0.12, -0.2)

# ---- 効果音（映像の出来事に同期） ----
for c in ['02', '03', '04', '05', '06', '07', '08']:
    put(sfx, whoosh(0.5), at(c, -0.25), 0.3, rng.uniform(-0.25, 0.25))
for c, g in (('03', 0.3), ('07', 0.32)):
    put(sfx, riser(1.6), at(c, -1.6), g, 0.0)
put(sfx, riser(1.4), vt('03', '逆に') - 1.4, 0.26, 0.0)
put(sfx, riser(1.2), vt('06', 'あえて') - 0.2, 0.22, 0.0)
put(sfx, riser(1.4), vt('07', 'つながりやすく') - 1.4, 0.28, 0.0)
BIG = [at('01', 0.95), vt('01', 'ほとんど') + 0.4,
       vt('02', '不利') + 0.05,
       vt('03', '当たり前') + 0.05, vt('03', '呼び出せない') + 0.1, vt('03', '逆に'), vt('03', '触れる') + 0.05,
       vt('04', '機会') + 0.05,
       vt('05', '使わざる') + 0.1,
       vt('06', 'なり得'),
       vt('07', 'ほぼ') + 0.1, vt('07', '見当たりません') + 0.05, vt('07', 'つながりやすく') + 0.05,
       vt('08', '一員') + 0.05, vt('08', '危機感') + 0.05]
for t in BIG:
    put(sfx, impact(0.9), t, 0.34)
SMALL = [vt('01', 'あまり'), vt('02', 'スマホ'), vt('02', '同じ道'), vt('03', '秘書'), vt('03', '依存'),
         vt('04', 'メール'), vt('04', '一社'), vt('04', '手間'), vt('04', '大きければ'), vt('04', '取るに'),
         vt('05', 'そうでなければ'), vt('05', '可能性'), vt('05', 'アーリー'),
         vt('06', 'なぜ'), vt('06', '一定数'), vt('06', 'それだけで'),
         vt('07', '怖い'), vt('07', 'オープン'), vt('07', 'レイヤー'), vt('07', '当然'),
         vt('08', '後れ'), vt('08', '持っていかれる')]
for t in SMALL:
    put(sfx, thud(0.8), t, 0.22)
# 01: 五つの名前が着地、線が伸びる
for i, ph in enumerate(['グーグル', 'スラック', 'ドロップボックス', 'ギットハブ', 'ノーション']):
    put(sfx, zap(1.0), vt('01', ph), 0.5, -0.4 + i * 0.2)
put(sfx, glide(0.7, 60, 72), vt('01', 'ほとんど') + 0.2, 0.5, 0.3)
put(sfx, glide(0.8, 55, 47), vt('01', 'ライン') + 0.2, 0.5, -0.3)
# 03: 線が撃ち出されて点に届く（6 本）、輪が閉じる、外の点が冷える（下がる音。解決しない）
for i in range(6):
    tt0 = S['03'] + 0.9 + i * ((vt('03', '当たり前') - S['03'] + 1.6 - 0.9) / 6) + 0.42
    put(sfx, zap(1.0), tt0, 0.55, -0.5 + i * 0.2)
put(sfx, glide(1.2, 62, 54, 0.8), vt('03', '呼び出せない'), 0.5, 0.4)
for i in range(10):
    put(sfx, zap(0.7), vt('03', 'プラグイン') + 0.2 + i * 0.11, 0.3, rng.uniform(-0.6, 0.6))
# 04: 札が並ぶ、一枚が外れる
for i in range(5):
    put(sfx, wood(72 + i * 2), at('04', 0.3 + i * 0.12), 0.3, -0.4 + i * 0.2)
put(sfx, whoosh(0.5, 3000, 800), vt('04', '一社') + 0.1, 0.22, 0.4)
# 05: 三つの塊、小さな点が順に
for i in range(3):
    put(sfx, thud(1.0), at('05', 0.3 + i * 0.18), 0.32)
for i in range(12):
    put(sfx, zap(0.5), vt('05', 'アーリー') + 0.4 + i * 0.09, 0.2, rng.uniform(-0.6, 0.6))
# 07: 網が灯る、モデルの札が湧く、日本へ寄る、光の束
for i in range(16):
    put(sfx, zap(0.5), vt('07', '便利') + i * 0.12, 0.22, rng.uniform(-0.7, 0.7))
for i in range(8):
    put(sfx, pop_bubble(0.6), vt('07', 'オープン') + i * 0.09, 0.18, rng.uniform(-0.6, 0.6))
put(sfx, whoosh(1.0, 4000, 500), vt('07', '日本の') - 0.1, 0.26, 0.4)
put(sfx, glide(1.6, 50, 74), vt('07', 'つながりやすく') - 0.1, 0.5, 0.0)
# 08 → ロゴ
put(sfx, whoosh(0.4, 500, 5200), LOGO - 0.4, 0.32, 0.3)
for dt, g in ((0.55, 0.8), (1.25, 0.5), (1.85, 0.3)):
    put(sfx, wood(76, 1.0), LOGO + dt, g, 0.0)
for i in range(5):
    put(sfx, pluck(76 + [0, 2, 3, 7, 10][i], 0.4), LOGO + 3.0 + i * 0.2, 0.7, -0.3 + i * 0.15)
for i, m in enumerate((52, 59, 64, 67, 71)):
    put(mus, bell(m + 12, 2.0), LOGO + 4.0 + i * 0.02, 0.24, -0.3 + i * 0.15)
put(mus, sub(52, 1.4), LOGO + 4.0, 0.7)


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
