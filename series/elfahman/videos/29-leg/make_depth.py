# depth maps (free, local) for the pictures of #29: rounded relief from the subject's mask. Masks: rembg isnet-general-use.
import cv2, numpy as np, sys
M, P = sys.argv[1], 'public/elfahman/29/'
def colour_mask(im, k=0): # warm skin (red over blue) against the teal room, cleaned to the big shapes
    b, g, r = [c.astype(np.float32) for c in cv2.split(cv2.GaussianBlur(im, (0, 0), 1.2))]; a = np.clip((r - b + 14 + k) / 26, 0, 1)
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > .5).astype(np.uint8)); keep = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 60000]).astype(np.uint8)
    keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, np.ones((25, 25))); return (np.maximum(a * cv2.dilate(keep, np.ones((3, 3))), cv2.erode(keep, np.ones((5, 5)))) * 255).astype(np.uint8)
for n, R in [('leg', 150), ('shoe', 170), ('ankles', 110), ('body', 90), ('chair', 90)]:
    im, full = cv2.imread(P + n + '.png'), cv2.imread(f'{M}/{n}_m.png', 0)
    if n == 'ankles': full = colour_mask(im)
    if n == 'shoe': a = colour_mask(im); a[1130:] = 0; full = np.maximum(full, a)
    if n == 'leg':  # + the grey trousers; and a clean empty room behind the leg
        b, g, r = [c.astype(np.float32) for c in cv2.split(cv2.GaussianBlur(im, (0, 0), 1.5))]; t = np.clip((12 - (b - r) + 8) / 14, 0, 1) * 255; t[:, :1080] = 0; t[500:] = 0; t = cv2.morphologyEx(t.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((21, 21))); lo = np.array([np.max(np.nonzero(t[:, x] > 128)[0], initial=0) for x in range(2048)], np.float32); lo = cv2.GaussianBlur(cv2.medianBlur(lo[None], 5), (0, 0), 3)[0]
        for x in range(1180, 2048): t[:int(lo[x]), x] = 255
        full = np.maximum(full, t)
        sm = cv2.resize(im, (256, 256), interpolation=cv2.INTER_AREA).astype(np.float32); ex = cv2.dilate(cv2.resize(full, (256, 256)), np.ones((13, 13))) > 20; ex[195:250, 25:160] = True
        for _ in range(3):
            w = (~ex).astype(np.float32); out = sm.copy()
            for sg in (4, 10, 24, 60):
                ww = cv2.GaussianBlur(w, (0, 0), sg * 1.6, sigmaY=sg * .45); bl = cv2.GaussianBlur(sm * w[..., None], (0, 0), sg * 1.6, sigmaY=sg * .45) / np.maximum(ww, 1e-4)[..., None]; hit = ex & (ww > .02); out[hit] = bl[hit]; ex2 = ex & ~hit; w = np.where(hit, 1, w).astype(np.float32); sm = out.copy(); ex = ex2
        sm = cv2.GaussianBlur(sm, (0, 0), 2.2); f = np.clip((np.arange(256) - 205) / 45, 0, 1)[:, None, None]; sm = sm * (1 - f) + sm[215:].mean((0, 1)) * f   # the floor ends in one plain colour
        cv2.imwrite(P + 'leg_bg.png', cv2.resize(sm, (1024, 1024), interpolation=cv2.INTER_CUBIC))
    m = cv2.resize(full, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
    d = cv2.distanceTransform((m > 110).astype(np.uint8), cv2.DIST_L2, 5) / (R / 2 * (2 if n == 'leg' else 1.6)); d = np.clip(d, 0, 1)
    z = np.sqrt(1 - (1 - d) ** 2); z = cv2.GaussianBlur(z, (0, 0), 5)
    soft = cv2.GaussianBlur(cv2.dilate(m, np.ones((41, 41))), (0, 0), 14)   # G = wide soft mask, B = mask
    cv2.imwrite(P + n + '_d.png', cv2.merge([m, soft, (z * 255).astype(np.uint8)]))  # file is R = relief, G = wide mask, B = mask
