# python3 cover.py base.jpg anton.woff out.jpg "SMALL LINE" "BIG LINE" h_small h_big y_big
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
W, H = 1080, 1920; pic = Image.open(sys.argv[1]).convert('RGB').resize((W, H), 1); yy = np.mgrid[0:H, 0:W][0].astype(np.float32)
A = np.asarray(pic, np.float32) / 255 * (1 - .62 * np.clip((760 - yy) / 300, 0, 1))[..., None]; pic = Image.fromarray((A * 255).astype('uint8'))
def title(pic, txt, cyc, h, c1, c2, gl, maxw):
    f = ImageFont.truetype(sys.argv[2], 400); bb = f.getbbox(txt); w0, h0 = bb[2] - bb[0], bb[3] - bb[1]; m = Image.new('L', (w0 + 40, h0 + 40)); ImageDraw.Draw(m).text((20 - bb[0], 20 - bb[1]), txt, font=f, fill=255)
    sl = .20; m = m.transform((int(m.width + sl * m.height), m.height), Image.AFFINE, (1, sl, -sl * m.height, 0, 1, 0), 3); k = h / h0; m = m.resize((int(min(maxw, m.width * k)), int(m.height * k)), 1)
    M = Image.new('L', (W, H)); M.paste(m, ((W - m.width) // 2, int(cyc - m.height / 2))); fat = M.filter(ImageFilter.MaxFilter(17)); ext = Image.new('L', (W, H))
    for i in range(0, 15): ext.paste(255, (i // 2, i), fat)
    A = np.asarray(pic, np.float32) / 255; mm = np.asarray(M, np.float32)[..., None] / 255; x = np.asarray(ext, np.float32)[..., None] / 255
    A = A + np.array(gl) * (np.asarray(ext.filter(ImageFilter.GaussianBlur(34)), np.float32) / 255)[..., None] * .55; A = A * (1 - x) + np.array([.008, .02, .035]) * x
    t = np.clip((yy - (cyc - h / 2)) / h, 0, 1)[..., None]; col = np.array(c1) * (1 - t) + np.array(c2) * t; ins = np.asarray(M.filter(ImageFilter.MinFilter(7)), np.float32)[..., None] / 255
    col = col + np.clip(mm - np.roll(ins, 3, 0), 0, 1) * .35 * (1 - t); return Image.fromarray((np.clip(A * (1 - mm) + col * mm, 0, 1) * 255).astype('uint8'))
pic = title(pic, sys.argv[4], 325, float(sys.argv[6]), (1, 1, 1), (.80, .88, .94), (.1, .2, .25), 860)
pic = title(pic, sys.argv[5], float(sys.argv[8]), float(sys.argv[7]), (.45, 1, 1), (.0, .66, .86), (.0, .55, .75), 860)
pic.filter(ImageFilter.UnsharpMask(2, 45, 2)).save(sys.argv[3], quality=95, subsampling=0)
