from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT_BOLD = '/workspace/.fonts/Pretendard-Bold.otf'
FONT_SEMI = '/workspace/.fonts/Pretendard-SemiBold.otf'

def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def draw_emblem(d, cx, cy, s):
    r = s * 0.26
    x0, y0, x1, y1 = cx - s/2, cy - s/2, cx + s/2, cy + s/2
    d.rounded_rectangle([x0, y0, x1, y1], radius=r, fill=(217, 119, 6))
    d.rounded_rectangle([x0 + s*0.05, y0 + s*0.05, x1 - s*0.05, y0 + s*0.45], radius=r*0.75, fill=(240, 162, 46))
    px = x0 + s * 0.30
    d.line([(px, y0 + s*0.79), (px, y0 + s*0.19)], fill=(11, 59, 36), width=max(3, int(s*0.075)))
    d.polygon([(px, y0 + s*0.19), (x0 + s*0.76, y0 + s*0.36), (px, y0 + s*0.53)], fill=(15, 81, 50))
    d.ellipse([x0 + s*0.24, y0 + s*0.725, x0 + s*0.80, y0 + s*0.875], fill=(11, 59, 36))
    br = s * 0.088
    bx, by = x0 + s*0.68, y0 + s*0.70
    d.ellipse([bx-br, by-br, bx+br, by+br], fill=(255, 255, 255))

W, H = 1200, 630
og = Image.new('RGB', (W, H))
d = ImageDraw.Draw(og)
for y in range(H):
    t = y / H
    c = lerp((10, 55, 33), (15, 81, 50), t / 0.5) if t < 0.5 else lerp((15, 81, 50), (9, 48, 29), (t-0.5)/0.5)
    d.line([(0, y), (W, y)], fill=c)

# soft gold glow (blended, opaque result)
glow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.ellipse([W*0.64, -H*0.55, W*1.35, H*0.72], fill=(242, 184, 75, 78))
glow = glow.filter(ImageFilter.GaussianBlur(80))
og = Image.alpha_composite(og.convert('RGBA'), glow).convert('RGB')
d = ImageDraw.Draw(og)

# decorative fairway arcs (blended light lines)
arc = Image.new('RGBA', (W, H), (0, 0, 0, 0))
ad = ImageDraw.Draw(arc)
for i in range(3):
    ad.ellipse([-W*0.18 + i*140, H*0.66 + i*46, W*1.5, H*1.55 + i*80], outline=(255, 255, 255, 22), width=3)
og = Image.alpha_composite(og.convert('RGBA'), arc).convert('RGB')
d = ImageDraw.Draw(og)

draw_emblem(d, 126, 112, 100)
f_brand = ImageFont.truetype(FONT_BOLD, 58)
f_title = ImageFont.truetype(FONT_BOLD, 60)
f_sub = ImageFont.truetype(FONT_SEMI, 27)
f_chip = ImageFont.truetype(FONT_BOLD, 25)
f_num = ImageFont.truetype(FONT_BOLD, 34)
f_name = ImageFont.truetype(FONT_BOLD, 29)

d.text((196, 80), 'FairwayPot', font=f_brand, fill=(255, 255, 255))
d.text((66, 208), 'Golf scorecard &', font=f_title, fill=(255, 255, 255))
d.text((66, 282), 'side-game settlement', font=f_title, fill=(242, 184, 75))
d.text((70, 380), 'Enter 18 holes once — skins, stroke bet,', font=f_sub, fill=(222, 238, 228))
d.text((70, 418), 'OB/hazard and birdie settle to exactly $0.', font=f_sub, fill=(222, 238, 228))

chips = ['Skins', 'Stroke bet', 'OB / Hazard', 'Birdie bonus', 'Min transfers']
x = 70
for c in chips:
    tw = d.textlength(c, font=f_chip)
    d.rounded_rectangle([x, 492, x + tw + 34, 544], radius=26, fill=(24, 100, 63), outline=(242, 184, 75), width=2)
    d.text((x + 17, 504), c, font=f_chip, fill=(255, 255, 255))
    x += tw + 46

# ── right: mini scorecard ──
cx0, cy0, cx1, cy1 = 760, 122, 1146, 520
sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
sd = ImageDraw.Draw(sh)
sd.rounded_rectangle([cx0, cy0 + 14, cx1, cy1 + 14], radius=30, fill=(0, 0, 0, 90))
sh = sh.filter(ImageFilter.GaussianBlur(18))
og = Image.alpha_composite(og.convert('RGBA'), sh).convert('RGB')
d = ImageDraw.Draw(og)
d.rounded_rectangle([cx0, cy0, cx1, cy1], radius=30, fill=(255, 255, 255))
d.rounded_rectangle([cx0 + 28, cy0 + 26, cx0 + 152, cy0 + 70], radius=22, fill=(226, 240, 231))
d.text((cx0 + 46, cy0 + 32), 'ROUND', font=f_chip, fill=(15, 81, 50))

rows = [('1', 'Alex', '68', '+$14', True), ('2', 'Jordan', '72', '−$4', False), ('3', 'Sam', '74', '−$10', False)]
for i, (rk, nm, sc, amt, gold) in enumerate(rows):
    ry = cy0 + 104 + i * 84
    d.ellipse([cx0 + 30, ry, cx0 + 86, ry + 56], fill=(242, 184, 75) if gold else (226, 240, 231))
    d.text((cx0 + 58, ry + 28), rk, font=f_chip, fill=(42, 26, 2) if gold else (15, 81, 50), anchor='mm')
    d.text((cx0 + 100, ry + 28), nm, font=f_name, fill=(16, 38, 26), anchor='lm')
    d.text((cx0 + 250, ry + 28), sc, font=f_num, fill=(16, 38, 26), anchor='rm')
    d.text((cx1 - 24, ry + 28), amt, font=f_chip, fill=(14, 122, 69) if amt[0] == '+' else (180, 35, 24), anchor='rm')
    if i < 2:
        d.line([(cx0 + 28, ry + 70), (cx1 - 28, ry + 70)], fill=(217, 228, 220), width=2)
d.text(((cx0 + cx1) // 2, cy1 - 36), 'settled to $0  ✓', font=f_chip, fill=(15, 81, 50), anchor='mm')

og.save(os.path.join(ROOT, 'og-image.png'), optimize=True)
print('og done')
