# Thumb rig for episode 24: keys HAND A / HAND B (magenta, same keyer as tools/prep_props.py) on ONE shared canvas
# (crop x 280..780, y 30..940 of the 1024 originals, so A and B line up pixel for pixel) and splits them at the thumb's top
# joint crease into: base (HAND A without the top segment), tip_a (A's top segment + 30 px overlap band), tip_b (B's).
# Pivot = the joint centre. usage: python3 series/elfahman/videos/24-hitchhiker-thumb/tools_rig24.py
import json, os, numpy as np, cv2
from PIL import Image
R, OUT = 'images/elfahman/raw/', 'public/elfahman/24-hitchhiker/'
X0, Y0, X1, Y1 = 280, 30, 780, 940
def key(n):
    a = np.array(Image.open(R + n + '.png').convert('RGB')).astype(np.float32)
    m = np.clip(((a[..., 0] + a[..., 2]) / 2 - a[..., 1] - 60) / 120, 0, 1)
    _, lab = cv2.connectedComponents((m > .5).astype(np.uint8), connectivity=4)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    band = cv2.dilate(bg.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    alpha = np.where(bg, 0, 1.0); alpha = np.where(band & ~bg, 1 - m, alpha)
    rgb = a.copy(); rgb[band] = np.minimum(rgb[band], rgb[band][:, [1]] + 40)
    return np.dstack([rgb, alpha * 255])[Y0:Y1, X0:X1]
A, B = key('hand_a'), key('hand_b')
h, w = A.shape[:2]
yy, xx = np.mgrid[0:h, 0:w]
# cut line along the crease: (430,250) -> (565,263) in original px
cut = 250 - Y0 + (xx + X0 - 430) * 13 / 135
above = yy < cut
bandm = yy < cut + 30
thumb = (xx + X0 > 320) & (xx + X0 < 600)  # the thumb column only (keeps the fist out of the tip layers)
feather = np.clip((cut + 30 - yy) / 22, 0, 1)  # the overlap band fades out over its lower 22 px (no colour seam on the base)
def save(arr, mask, name, f=None):
    o = arr.copy(); o[..., 3] = np.where(mask, o[..., 3], 0) * (1 if f is None else f)
    Image.fromarray(o.astype(np.uint8), 'RGBA').save(OUT + name)
os.makedirs(OUT, exist_ok=True)
save(A, ~above, 'hand_base.png')
save(A, bandm & thumb, 'tip_a.png', feather)
save(B, bandm & thumb, 'tip_b.png', feather)
save(A, np.ones_like(above), 'hand_a_full.png'); save(B, np.ones_like(above), 'hand_b_full.png')
pv = [497 - X0, 257 - Y0]
json.dump({'w': w, 'h': h, 'pivot': pv, 'origin': [X0, Y0]}, open(OUT + 'rig.json', 'w'))
print('canvas', w, h, 'pivot', pv)
