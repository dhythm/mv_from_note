"""スチルを番号つきで一覧に: .venv/bin/python tools/grid.py <出力jpg> <t1,t2,...> [列数]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
out, ts = sys.argv[1], sys.argv[2].split(',')
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3
R = Path(__file__).resolve().parents[1] / 'out' / 'review'
ims = [Image.open(R / f"still_{t.replace('.', '_')}.png").convert('RGB') for t in ts]
w, h = 640, 360
S = Image.new('RGB', (w * cols, h * ((len(ims) + cols - 1) // cols)), 'white')
for i, im in enumerate(ims):
    im = im.resize((w, h)); ImageDraw.Draw(im).text((6, 6), ts[i], fill='red')
    S.paste(im, ((i % cols) * w, (i // cols) * h))
S.save(out, quality=82)
