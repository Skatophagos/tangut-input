"""Draws installer/side.bmp, the picture on the installer's first and last page (164 x 314)."""
from PIL import Image, ImageDraw, ImageFont
import os
here = os.path.dirname(os.path.abspath(__file__)); font = os.path.join(here, '..', 'fonts', 'NotoSerifTangut-Regular.ttf')
k = 4; W, H = 164 * k, 314 * k
im = Image.new('RGB', (W, H), (168, 40, 28)); d = ImageDraw.Draw(im)
for ch, y in (('\U00017f07', 34), ('\U0001875e', 120)):          # "Tangut", "writing"
    f = ImageFont.truetype(font, 84 * k); b = d.textbbox((0, 0), ch, font=f)
    d.text(((W - (b[2] - b[0])) / 2 - b[0], y * k - b[1]), ch, font=f, fill=(255, 255, 255))
d.rectangle((24 * k, 224 * k, W - 24 * k, 224 * k + k), fill=(236, 178, 170))
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15 * k); t = 'Tangut Input'; b = d.textbbox((0, 0), t, font=f)
d.text(((W - (b[2] - b[0])) / 2 - b[0], 240 * k), t, font=f, fill=(255, 255, 255))
im.resize((164, 314), Image.LANCZOS).save(os.path.join(here, '..', 'installer', 'side.bmp'))
