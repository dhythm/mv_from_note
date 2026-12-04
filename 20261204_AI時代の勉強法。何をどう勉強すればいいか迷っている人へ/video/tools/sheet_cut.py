"""カットごとのスチル一覧: python tools/sheet_cut.py <名前> <秒,秒,...>  → out/review/sheet_<名前>.jpg"""
import sys
from PIL import Image
name, ts = sys.argv[1], sys.argv[2].split(',')
ims = [Image.open(f"out/review/still_{t.replace('.', '_')}.png") for t in ts]
w, h = ims[0].size
cols = 2
rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (w * cols, h * rows), 'white')
for i, im in enumerate(ims):
    S.paste(im.convert('RGB'), ((i % cols) * w, (i // cols) * h))
S.save(f'out/review/sheet_{name}.jpg', quality=82)
