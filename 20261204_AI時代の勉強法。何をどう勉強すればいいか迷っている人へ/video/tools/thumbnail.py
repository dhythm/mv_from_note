"""YouTube サムネイル（1280x720）。絵は Codex CLI の image_gen（GPT Image）で生成し、題字は本編の書体で重ねる。

使い方: .venv/bin/python tools/thumbnail.py <生成画像.png> <出力.jpg>
生成のプロンプトと方法は ../assets/thumbnail/thumbnail_prompt.txt。
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
PAPER = (247, 244, 238)
INK = (26, 25, 22)
GRAY = (107, 101, 96)
FONT = Path(__file__).resolve().parents[2] / 'assets/fonts/NotoSansJP-wght.ttf'


def font(size: int, weight: int) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(str(FONT), size)
    try:
        f.set_variation_by_axes([weight])
    except (OSError, AttributeError) as e:
        print(f'太さの指定に失敗: {e}', file=sys.stderr)
    return f


def main(src: str, dst: str) -> None:
    if not FONT.exists():
        sys.exit(f'フォントがない: {FONT}')
    try:
        bg = Image.open(src).convert('RGB')
    except OSError as e:
        sys.exit(f'生成画像を開けない: {e}')
    # 16:9 に合わせて縮小・中央で切る
    s = max(W / bg.width, H / bg.height)
    bg = bg.resize((round(bg.width * s), round(bg.height * s)), Image.LANCZOS)
    x0 = (bg.width - W) // 2
    y0 = (bg.height - H) // 2
    # 図を右へ 70px 寄せ、題字の余白を広げる（空いた左は紙色）
    canvas = Image.new('RGB', (W, H), PAPER)
    canvas.paste(bg.crop((x0, y0, x0 + W - 70, y0 + H)), (70, 0))
    d = ImageDraw.Draw(canvas)
    # 墨の帯（題字の結び「違うのは速さ。」を受ける）
    d.polygon([(0, 452), (690, 452), (664, 632), (0, 632)], fill=INK)
    blue = (31, 78, 137)
    lines = [
        ('AI時代の勉強法', 56, 800, blue, 62, 70),
        ('基礎は、', 64, 700, GRAY, 60, 160),
        ('昔のまま。', 124, 900, INK, 52, 248),
        ('違うのは速さ。', 88, 900, PAPER, 50, 490),
    ]
    for text, size, weight, color, x, y in lines:
        d.text((x, y), text, font=font(size, weight), fill=color)
    canvas.save(dst, quality=92)
    print(dst)


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
