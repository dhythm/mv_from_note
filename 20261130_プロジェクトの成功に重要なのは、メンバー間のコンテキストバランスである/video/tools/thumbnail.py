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
    canvas = bg.crop((x0, y0, x0 + W, y0 + H))
    d = ImageDraw.Draw(canvas)
    # 墨の帯（本編 01 の「バランス。」の面と同じ斜め）
    d.polygon([(0, 432), (676, 432), (648, 606), (0, 606)], fill=INK)
    lines = [
        ('プロジェクトの成功に', 52, 700, INK, 62, 56),
        ('重要なのは、', 52, 700, INK, 62, 126),
        ('メンバー間の', 72, 900, INK, 58, 208),
        ('コンテキスト', 94, 900, INK, 54, 298),
        ('バランス', 134, 900, PAPER, 52, 428),
        ('である。', 52, 700, GRAY, 62, 618),
    ]
    for text, size, weight, color, x, y in lines:
        d.text((x, y), text, font=font(size, weight), fill=color)
    canvas.save(dst, quality=92)
    print(dst)


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
