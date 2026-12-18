"""Contact sheet: python3 sheet.py out.png img1 img2 ... (labels each tile with its time at 30 fps, or a given label)"""
import sys, re
from PIL import Image, ImageDraw, ImageFont
out, files = sys.argv[1], sys.argv[2:]
ims = [Image.open(f).convert('RGB') for f in files]
tw = 640; th = int(ims[0].height * tw / ims[0].width)
cols = 4; rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (cols * tw, rows * (th + 28)), (20, 20, 24))
d = ImageDraw.Draw(S)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: font = ImageFont.load_default()
for k, (im, f) in enumerate(zip(ims, files)):
    x, y = (k % cols) * tw, (k // cols) * (th + 28)
    S.paste(im.resize((tw, th)), (x, y + 28))
    m = re.search(r'f(\d+)', f.split('/')[-1])
    lab = f"{int(m.group(1)) / 30:.1f}s" if m else f.split('/')[-1]
    d.text((x + 8, y + 3), lab, fill=(255, 210, 63), font=font)
S.save(out)
print(out, S.size)
