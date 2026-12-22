from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os, math

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'icons')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(OUT, exist_ok=True)

FONT_BOLD = '/workspace/.fonts/Pretendard-Bold.otf'
FONT_SEMI = '/workspace/.fonts/Pretendard-SemiBold.otf'
FONT_INTER = os.path.join(ROOT, 'fonts', 'Inter-400-normal.woff2')

def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def gradient_bg(size):
    img = Image.new('RGB', (size, size), '#0F5132')
    d = ImageDraw.Draw(img)
    top, mid, bot = (10, 55, 33), (15, 81, 50), (10, 54, 32)
    for y in range(size):
        t = y / size
        c = lerp(top, mid, t / 0.45) if t < 0.45 else lerp(mid, bot, (t - 0.45) / 0.55)
        d.line([(0, y), (size, y)], fill=c)
    return img

def emblem(img, cx, cy, s):
    """Draw the FairwayPot mark centered at (cx, cy) with box size s."""
    d = ImageDraw.Draw(img, 'RGBA')
    # gold rounded square
    r = s * 0.26
    x0, y0, x1, y1 = cx - s/2, cy - s/2, cx + s/2, cy + s/2
    d.rounded_rectangle([x0, y0, x1, y1], radius=r, fill=(217, 119, 6, 255))
    # light sheen top
    d.rounded_rectangle([x0 + s*0.04, y0 + s*0.04, x1 - s*0.04, y0 + s*0.46], radius=r*0.8, fill=(242, 184, 75, 150))
    # pole
    px = x0 + s * 0.30
    d.line([(px, y0 + s*0.79), (px, y0 + s*0.19)], fill=(11, 59, 36, 255), width=max(2, int(s*0.075)))
    # flag
    d.polygon([(px, y0 + s*0.19), (x0 + s*0.76, y0 + s*0.36), (px, y0 + s*0.53)], fill=(15, 81, 50, 255))
    # ground ellipse
    d.ellipse([x0 + s*0.24, y0 + s*0.725, x0 + s*0.80, y0 + s*0.875], fill=(11, 59, 36, 255))
    # ball
    br = s * 0.088
    bx, by = x0 + s*0.68, y0 + s*0.70
    d.ellipse([bx-br, by-br, bx+br, by+br], fill=(255, 255, 255, 255))

def make_icon(size, maskable=False, out_name=None):
    S = size * 4
    img = gradient_bg(S)
    d = ImageDraw.Draw(img, 'RGBA')
    # subtle fairway arcs
    for i in range(3):
        box = [-S*0.2 + i*S*0.12, S*0.5 + i*S*0.08, S*1.2, S*1.5 + i*S*0.1]
        d.arc(box, 200, 340, fill=(255, 255, 255, 18), width=max(2, int(S*0.008)))
    if maskable:
        emblem(img, S/2, S/2, S*0.56)
    else:
        # rounded app icon: emblem inside rounded square covering full image
        emblem(img, S/2, S/2, S*0.66)
        # mask corners
        mask = Image.new('L', (S, S), 0)
        md = ImageDraw.Draw(mask)
        md.rounded_rectangle([0, 0, S-1, S-1], radius=int(S*0.22), fill=255)
        img = Image.composite(img, Image.new('RGB', (S, S), (15, 81, 50)), mask)
    img = img.resize((size, size), Image.LANCZOS)
    img.save(os.path.join(OUT, out_name), optimize=True)

make_icon(192, False, 'icon-192.png')
make_icon(512, False, 'icon-512.png')
make_icon(512, True, 'icon-maskable-512.png')
# apple touch icon — opaque square
S = 720
img = gradient_bg(S)
emblem(img, S/2, S/2, S*0.66)
img.resize((180, 180), Image.LANCZOS).save(os.path.join(OUT, 'apple-touch-icon.png'), optimize=True)

# ── OG image 1200x630 ──
W, H = 1200, 630
og = gradient_bg(H).resize((W, H)) if False else Image.new('RGB', (W, H))
d = ImageDraw.Draw(og, 'RGBA')
for y in range(H):
    t = y / H
    c = lerp((10, 55, 33), (15, 81, 50), t / 0.5) if t < 0.5 else lerp((15, 81, 50), (9, 48, 29), (t-0.5)/0.5)
    d.line([(0, y), (W, y)], fill=c)
# glow circle
glow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.ellipse([W*0.62, -H*0.5, W*1.35, H*0.75], fill=(242, 184, 75, 50))
glow = glow.filter(ImageFilter.GaussianBlur(70))
og = Image.alpha_composite(og.convert('RGBA'), glow)
d = ImageDraw.Draw(og, 'RGBA')
for i in range(3):
    d.ellipse([-W*0.15 + i*130, H*0.62 + i*40, W*1.5, H*1.5 + i*70], outline=(255, 255, 255, 16), width=3)

emblem(og, 132, 120, 104)
f_brand = ImageFont.truetype(FONT_BOLD, 62)
f_title = ImageFont.truetype(FONT_BOLD, 76)
f_sub = ImageFont.truetype(FONT_SEMI, 34)
f_small = ImageFont.truetype(FONT_SEMI, 27)
f_chip = ImageFont.truetype(FONT_BOLD, 26)
d.text((206, 88), 'FairwayPot', font=f_brand, fill=(255, 255, 255, 255))
d.text((72, 226), 'Golf scorecard &', font=f_title, fill=(255, 255, 255, 255))
d.text((72, 316), 'side-game settlement', font=f_title, fill=(242, 184, 75, 255))
d.text((76, 432), 'Enter 18 holes once — skins, stroke bet, OB/hazard & birdie', font=f_sub, fill=(225, 240, 230, 235))
d.text((76, 478), 'bonuses settle themselves to exactly zero.', font=f_sub, fill=(225, 240, 230, 235))
chips = ['Skins', 'Stroke Bet', 'OB / Hazard', 'Birdie Bonus', 'Min Transfers']
x = 76
for c in chips:
    tw = d.textlength(c, font=f_chip)
    d.rounded_rectangle([x, 540, x + tw + 36, 540 + 50], radius=25, fill=(255, 255, 255, 26), outline=(242, 184, 75, 120), width=2)
    d.text((x + 18, 552), c, font=f_chip, fill=(255, 255, 255, 240))
    x += tw + 50

# right: mini score card
card = [760, 150, 1140, 500]
d.rounded_rectangle(card, radius=30, fill=(255, 255, 255, 250))
d.rounded_rectangle([card[0]+28, card[1]+28, card[0]+150, card[1]+70], radius=21, fill=(226, 240, 231, 255))
d.text((card[0]+46, card[1]+34), 'ROUND', font=f_chip, fill=(15, 81, 50, 255))
rows = [('1', 'Alex', '68', '+$14', True), ('2', 'Jordan', '72', '−$4', False), ('3', 'Sam', '74', '−$10', False)]
for i, (rk, nm, sc, amt, gold) in enumerate(rows):
    ry = card[1] + 104 + i * 82
    d.ellipse([card[0]+34, ry, card[0]+90, ry+56], fill=(242, 184, 75, 255) if gold else (226, 240, 231, 255))
    d.text((card[0]+52 if rk != '1' else card[0]+53, ry + 12), rk, font=f_chip, fill=(42, 26, 2, 255) if gold else (15, 81, 50, 255))
    d.text((card[0]+108, ry + 8), nm, font=f_chip, fill=(16, 38, 26, 255))
    d.text((card[0]+274, ry + 4), sc, font=f_sub, fill=(16, 38, 26, 255))
    d.text((card[0]+274, ry + 2), amt, font=f_small, fill=(14, 122, 69, 255) if amt[0] == '+' else (180, 35, 24, 255))
    d.line([(card[0]+30, ry + 70), (card[0]+350, ry + 70)], fill=(217, 228, 220, 255), width=2)

og.convert('RGB').save(os.path.join(ROOT, 'og-image.png'), optimize=True)
print('icons + og done')
