"""Draws the two tray/program icons: the character 𘝞 "writing" in white on red (on grey when switched off)."""
from PIL import Image, ImageDraw, ImageFont
import os, sys
font = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fonts', 'NotoSerifTangut-Regular.ttf'); CH = '\U0001875e'
def one(sz, bg):
    k = 8; n = sz * k
    im = Image.new('RGBA', (n, n)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, n - 1, n - 1), radius=n * 0.2, fill=bg)
    f = ImageFont.truetype(font, int(n * (0.92 if sz <= 24 else 0.8))); b = d.textbbox((0, 0), CH, font=f)
    d.text(((n - (b[2] - b[0])) / 2 - b[0], (n - (b[3] - b[1])) / 2 - b[1]), CH, font=f, fill='white', stroke_width=int(n * 0.012) if sz <= 24 else 0, stroke_fill='white')
    return im.resize((sz, sz), Image.LANCZOS)
for name, bg in (('on', (168, 40, 28, 255)), ('off', (138, 146, 155, 255))):
    ims = [one(s, bg) for s in (256, 64, 48, 40, 32, 24, 20, 16)]
    ims[0].save(f'{sys.argv[1]}/{name}.ico', sizes=[i.size for i in ims], append_images=ims[1:])
