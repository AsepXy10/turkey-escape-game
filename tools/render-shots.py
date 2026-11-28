#!/usr/bin/env python3
"""PIL renders of Gobble Dash's four screenshot poses.

This mirrors the game's own code (game/src/*.js) as closely as a still
image can: the same seed (20261128) builds the same course through the
same mulberry32 + placement rules, the same palette, the same camera
(travelled distance), the same poses from shots.js, and the same HUD
numbers. The output is 4 JPEGs, 1280x720, each under 256 KiB.

Run: python3 ~/workspace/makefun/turkey-escape-entry/tools/render-shots.py
"""
import json
import math
import os
from PIL import Image, ImageDraw, ImageFont

ENTRY = os.path.expanduser('~/workspace/makefun/turkey-escape-entry')
OUT = os.path.join(ENTRY, 'screenshots')
SEED = 20261128
W, H = 1280, 720
GROUND_Y = 600
PPM = 12  # pixels per metre
TURKEY_X = 250

# --- palette: copied from game/src/config.js PALETTE -----------------------
PAL = {
    'skyTop': (46, 29, 78), 'skyMid': (179, 74, 94), 'skyLow': (242, 163, 94),
    'sun': (255, 217, 138), 'hillFar': (92, 47, 85), 'hillNear': (61, 35, 64),
    'treeDark': (35, 61, 42), 'treeMid': (47, 82, 51),
    'barnRed': (166, 58, 46), 'barnRoof': (110, 36, 28), 'barnTrim': (244, 227, 194),
    'fenceWood': (122, 82, 48), 'groundTop': (125, 155, 74), 'groundDirt': (93, 68, 38),
    'groundDark': (74, 52, 25), 'grassTuft': (148, 185, 94),
    'turkeyBody': (138, 90, 43), 'turkeyDark': (107, 66, 30), 'turkeyWing': (160, 106, 51),
    'turkeyHead': (201, 138, 75), 'turkeyBeak': (232, 161, 58), 'turkeyWattle': (194, 47, 47),
    'turkeyTail': (181, 118, 58), 'turkeyTailTip': (232, 194, 94),
    'farmerShirt': (63, 109, 179), 'farmerOveralls': (46, 74, 122),
    'farmerHat': (217, 179, 106), 'farmerSkin': (224, 170, 126),
    'ovenBrick': (140, 59, 46), 'ovenDark': (94, 36, 27),
    'flameOuter': (255, 122, 26), 'flameInner': (255, 210, 62),
    'knifeBlade': (223, 230, 238), 'knifeHandle': (90, 51, 36),
    'cornYellow': (242, 194, 48), 'cornHusk': (79, 143, 58),
    'hudText': (255, 233, 184), 'hudAccent': (255, 210, 62),
}

# --- seeded RNG: mulberry32, same as game/src/random.js -------------------
def _imul(x, y):
    # 32-bit signed multiply, bit-identical to JS Math.imul.
    return ((x & 0xFFFFFFFF) * (y & 0xFFFFFFFF)) & 0xFFFFFFFF

def mulberry32(seed):
    a = seed & 0xFFFFFFFF
    def nxt():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = _imul(a ^ (a >> 15), 1 | a)
        t = (((t + _imul(t ^ (t >> 7), 61 | t)) & 0xFFFFFFFF) ^ t) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return nxt

def rng_range(rnd, lo, hi):
    return lo + rnd() * (hi - lo)

def rng_int(rnd, lo, hi):
    return lo + int(rnd() * (hi - lo + 1))

def rng_pick(rnd, lst):
    return lst[int(rnd() * len(lst))]

# --- world: same placement rules as game/src/world.js ----------------------
SIZES = {'hay': (86, 74), 'fence': (64, 62), 'branch': (110, 40),
         'oven': (96, 132), 'knife': (74, 26)}
LIFTS = {'hay': 0, 'fence': 0, 'branch': 38, 'oven': 0, 'knife': 40}
KINDS = ['hay', 'fence', 'branch', 'oven', 'knife']

def build_world(seed):
    rnd = mulberry32(seed)
    clouds, trees, tufts = [], [], []
    for _ in range(14):
        clouds.append({'x': rng_range(rnd, 0, 13000), 'y': rng_range(rnd, 40, 190),
                       's': rng_range(rnd, 0.6, 1.5), 'speed': rng_range(rnd, 6, 16)})
    for _ in range(90):
        trees.append({'x': rng_range(rnd, 200, 12800), 's': rng_range(rnd, 0.7, 1.6),
                      'kind': rng_pick(rnd, ['round', 'pine', 'bare']), 'far': rnd() < 0.45})
    for _ in range(260):
        tufts.append({'x': rng_range(rnd, 0, 13000), 'y': rng_range(rnd, 0, 26),
                      's': rng_range(rnd, 0.6, 1.3)})
    obstacles, corns = [], []
    course_px = 1000 * PPM
    x = 45 * PPM
    last_kind = ''
    while x < course_px - 500:
        kind = rng_pick(rnd, KINDS)
        if kind in ('oven', 'branch') and kind == last_kind:
            kind = rng_pick(rnd, ['hay', 'fence', 'knife'])
        last_kind = kind
        w, h = SIZES[kind]
        obstacles.append({'kind': kind, 'x': x, 'y': GROUND_Y - LIFTS[kind] - h,
                          'w': w, 'h': h, 'phase': rng_range(rnd, 0, math.pi * 2)})
        if rnd() < 0.75:
            n = rng_int(rnd, 3, 5)
            arc = rnd() < 0.5
            for i in range(n):
                corns.append({'x': x - 150 + i * 34,
                              'y': GROUND_Y - 52 - (math.sin((i / (n - 1)) * math.pi) * 74 if arc else 0)})
        x += rng_range(rnd, 190, 330) + (130 if kind == 'oven' else 0)
    return {'obstacles': obstacles, 'corns': corns, 'trees': trees,
            'clouds': clouds, 'tufts': tufts, 'gate': {'x': course_px}}

def oven_flame_up(ob, t):
    cycle = 1.1 + 1.5
    return ((t + ob['phase']) % cycle) < 1.1

def knife_box(ob, travelled, t):
    sweep = math.sin(t * 2.2 + ob['phase']) * 130
    return (ob['x'] - travelled + sweep, ob['y'], ob['w'], ob['h'])

# --- fonts ------------------------------------------------------------------
def font(bold, size):
    for path in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
                 '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
        if bold and 'Bold' not in path:
            continue
        if not bold and 'Bold' in path:
            continue
        try:
            return ImageFont.truetype(path, size)
        except Exception:
            pass
    return ImageFont.load_default()

# --- drawing helpers ---------------------------------------------------------
def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def vgrad(img, top, mid, low, y0=0, y1=H):
    d = ImageDraw.Draw(img)
    for y in range(y0, y1):
        f = (y - y0) / max(1, (y1 - y0 - 1))
        if f < 0.45:
            c = lerp(top, mid, f / 0.45)
        elif f < 0.75:
            c = lerp(mid, low, (f - 0.45) / 0.30)
        else:
            c = lerp(low, (61, 35, 64), (f - 0.75) / 0.25)
        d.line([(0, y), (W, y)], fill=c)

def rot_ellipse(img, cx, cy, rx, ry, angle_deg, fill):
    layer = Image.new('RGBA', (rx * 4 + 8, ry * 4 + 8), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    ld.ellipse([4, 4, 4 + rx * 2, 4 + ry * 2], fill=fill + (255,))
    layer = layer.rotate(angle_deg, resample=Image.BICUBIC, center=(rx * 2 + 4, ry * 2 + 4))
    img.paste(layer, (int(cx - rx * 2 - 4), int(cy - ry * 2 - 4)), layer)

def draw_turkey(d, img, x, ground_y, phase, sliding, airborne):
    squash = 0.62 if sliding else 1.0
    # tail fan
    for i in range(-2, 3):
        ang = math.radians(i * 19.5 - 28.6)
        tx = x - 26 + math.sin(ang) * 16
        ty = ground_y - 34 * squash - math.cos(ang) * 16
        rot_ellipse(img, tx, ty, 8, 20, math.degrees(ang), PAL['turkeyTail'])
        rot_ellipse(img, tx + math.sin(ang) * 14, ty - math.cos(ang) * 14, 5, 7,
                    math.degrees(ang), PAL['turkeyTailTip'])
    # body + wing
    d.ellipse([x - 34, ground_y - 52 * squash, x + 34, ground_y], fill=PAL['turkeyBody'])
    d.ellipse([x - 24, ground_y - 37 * squash, x + 16, ground_y - 11 * squash], fill=PAL['turkeyWing'])
    # legs
    swing = 0.5 if airborne else math.sin(phase) * 0.9
    d.line([x - 8, ground_y - 4, x - 8 + swing * 12, ground_y], fill=PAL['turkeyBeak'], width=4)
    d.line([x + 8, ground_y - 4, x + 8 - swing * 12, ground_y], fill=PAL['turkeyBeak'], width=4)
    # neck, head, beak, wattle, eye
    d.ellipse([x + 17, ground_y - 67 * squash, x + 35, ground_y - 37 * squash], fill=PAL['turkeyHead'])
    d.ellipse([x + 18, ground_y - 75 * squash, x + 42, ground_y - 53 * squash], fill=PAL['turkeyHead'])
    d.polygon([(x + 38, ground_y - 66), (x + 50, ground_y - 62), (x + 38, ground_y - 58)], fill=PAL['turkeyBeak'])
    d.ellipse([x + 32, ground_y - 61, x + 40, ground_y - 47], fill=PAL['turkeyWattle'])
    d.ellipse([x + 29, ground_y - 69, x + 35, ground_y - 63], fill=(28, 18, 16))

def draw_farmer(d, x, ground_y, phase, close):
    swing = math.sin(phase) * 0.9
    d.rectangle([x - 14, ground_y - 52, x + 14, ground_y], fill=PAL['farmerOveralls'])
    d.rectangle([x - 15, ground_y - 74, x + 15, ground_y - 48], fill=PAL['farmerShirt'])
    d.line([x - 6, ground_y - 2, x - 6 + swing * 14, ground_y], fill=PAL['farmerOveralls'], width=7)
    d.line([x + 6, ground_y - 2, x + 6 - swing * 14, ground_y], fill=PAL['farmerOveralls'], width=7)
    d.line([x - 12, ground_y - 66, x - 22, ground_y - 52 - swing * 8], fill=PAL['farmerShirt'], width=6)
    d.line([x + 12, ground_y - 66, x + 24, ground_y - 92 if close else ground_y - 56 + swing * 8],
           fill=PAL['farmerShirt'], width=6)
    if close:
        d.line([x + 24, ground_y - 92, x + 30, ground_y - 118], fill=(201, 163, 94), width=3)
        d.line([x + 24, ground_y - 92, x + 18, ground_y - 116], fill=(201, 163, 94), width=3)
        d.line([x + 24, ground_y - 92, x + 24, ground_y - 120], fill=(201, 163, 94), width=3)
    d.ellipse([x - 11, ground_y - 95, x + 11, ground_y - 73], fill=PAL['farmerSkin'])
    d.ellipse([x - 17, ground_y - 97, x + 17, ground_y - 87], fill=PAL['farmerHat'])
    d.rectangle([x - 8, ground_y - 104, x + 8, ground_y - 92], fill=PAL['farmerHat'])
    d.ellipse([x + 2, ground_y - 88, x + 6, ground_y - 84], fill=(28, 18, 16))
    d.line([x - 4, ground_y - 79, x + 8, ground_y - 79], fill=(122, 82, 48), width=3)

def draw_tree(d, x, base_y, s, kind, far):
    col = PAL['treeDark'] if far else PAL['treeMid']
    d.rectangle([x - 4 * s, base_y - 46 * s, x + 4 * s, base_y], fill=(74, 52, 25))
    if kind == 'pine':
        for i in range(3):
            w = (52 - i * 13) * s
            y = base_y - 40 * s - i * 26 * s
            d.polygon([(x, y - 30 * s), (x - w / 2, y + 12 * s), (x + w / 2, y + 12 * s)], fill=col)
    elif kind == 'bare':
        d.line([x, base_y - 44 * s, x - 16 * s, base_y - 78 * s], fill=col, width=max(2, int(4 * s)))
        d.line([x, base_y - 52 * s, x + 18 * s, base_y - 84 * s], fill=col, width=max(2, int(4 * s)))
        d.line([x, base_y - 60 * s, x + 2 * s, base_y - 96 * s], fill=col, width=max(2, int(4 * s)))
    else:
        d.ellipse([x - 34 * s, base_y - 104 * s, x + 34 * s, base_y - 44 * s], fill=col)
        d.ellipse([x - 46 * s, base_y - 76 * s, x - 2 * s, base_y - 40 * s], fill=col)
        d.ellipse([x + 2 * s, base_y - 76 * s, x + 46 * s, base_y - 40 * s], fill=col)

def draw_barn(d, x):
    y = GROUND_Y - 96
    d.rectangle([x, y, x + 190, y + 96], fill=PAL['barnRed'])
    d.polygon([(x - 12, y), (x + 95, y - 58), (x + 202, y)], fill=PAL['barnRoof'])
    d.rectangle([x + 70, y + 34, x + 120, y + 96], outline=PAL['barnTrim'], width=5)
    d.line([x + 70, y + 34, x + 120, y + 96], fill=PAL['barnTrim'], width=5)
    d.line([x + 120, y + 34, x + 70, y + 96], fill=PAL['barnTrim'], width=5)
    d.rectangle([x + 18, y + 22, x + 48, y + 48], fill=PAL['barnTrim'])
    d.rectangle([x + 142, y + 22, x + 172, y + 48], fill=PAL['barnTrim'])

def draw_corn(d, x, y, t):
    bob = math.sin(t * 3 + x * 0.05) * 3
    y += bob
    d.ellipse([x - 9, y - 15, x + 9, y + 15], fill=PAL['cornYellow'])
    for r in (-1, 0, 1):
        d.rectangle([x + r * 5 - 1, y - 11, x + r * 5 + 1, y + 11], fill=(217, 164, 31))
    d.polygon([(x - 9, y + 6), (x - 14, y + 20), (x - 2, y + 12)], fill=PAL['cornHusk'])
    d.polygon([(x + 9, y + 6), (x + 14, y + 20), (x + 2, y + 12)], fill=PAL['cornHusk'])

def draw_obstacle(d, img, ob, travelled, t):
    if ob['kind'] == 'knife':
        bx, by, bw, bh = knife_box(ob, travelled, t)
    else:
        bx, by, bw, bh = ob['x'] - travelled, ob['y'], ob['w'], ob['h']
    if bx < -180 or bx > W + 180:
        return
    kind = ob['kind']
    if kind == 'hay':
        d.ellipse([bx, by, bx + bw, by + bh], fill=(201, 163, 94))
        d.ellipse([bx + 8, by + 8, bx + bw - 8, by + bh - 8], outline=(138, 106, 52), width=3)
        d.ellipse([bx + bw / 4, by + bh / 4, bx + 3 * bw / 4, by + 3 * bh / 4], outline=(138, 106, 52), width=3)
    elif kind == 'fence':
        d.rectangle([bx + 4, by + 8, bx + 12, by + bh], fill=PAL['fenceWood'])
        d.rectangle([bx + bw - 12, by + 8, bx + bw - 4, by + bh], fill=PAL['fenceWood'])
        d.rectangle([bx, by + 12, bx + bw, by + 20], fill=PAL['fenceWood'])
        d.rectangle([bx, by + 34, bx + bw, by + 42], fill=PAL['fenceWood'])
    elif kind == 'branch':
        d.rectangle([bx - 10, by - 34, bx + bw + 10, by - 22], fill=(74, 52, 25))
        d.ellipse([bx, by - 14, bx + bw, by + 38], fill=PAL['treeMid'])
        d.ellipse([bx - 10, by + 10, bx + 38, by + 42], fill=PAL['treeMid'])
        d.ellipse([bx + bw - 38, by + 10, bx + bw + 10, by + 42], fill=PAL['treeMid'])
    elif kind == 'oven':
        flame = oven_flame_up(ob, t)
        d.rounded_rectangle([bx, by, bx + bw, by + bh], radius=8, fill=PAL['ovenBrick'])
        for r in range(4):
            d.line([bx + 4, by + 22 + r * 28, bx + bw - 4, by + 22 + r * 28], fill=PAL['ovenDark'], width=3)
        d.ellipse([bx + bw / 2 - 26, by + bh - 46, bx + bw / 2 + 26, by + bh - 6], fill=(29, 13, 8))
        d.ellipse([bx + bw / 2 - 18, by + bh - 36, bx + bw / 2 + 18, by + bh - 12],
                  fill=PAL['flameInner'] if flame else (58, 20, 12))
        d.rectangle([bx + bw - 30, by - 26, bx + bw - 10, by], fill=PAL['ovenDark'])
        if flame:
            flick = math.sin(t * 31) * 10
            d.polygon([(bx + 18, by - 8), (bx + bw / 2 + flick, by - 128), (bx + bw - 18, by - 8)],
                      fill=PAL['flameOuter'])
            d.polygon([(bx + 30, by - 8), (bx + bw / 2 - flick, by - 88), (bx + bw - 30, by - 8)],
                      fill=PAL['flameInner'])
    elif kind == 'knife':
        cx, cy = bx + bw / 2, by + bh / 2
        layer = Image.new('RGBA', (140, 60), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.polygon([(18, 24), (70, 21), (86, 30), (70, 39), (18, 36)], fill=PAL['knifeBlade'] + (255,))
        ld.rectangle([0, 23, 20, 37], fill=PAL['knifeHandle'] + (255,))
        layer = layer.rotate(-28, resample=Image.BICUBIC, center=(70, 30))
        img.paste(layer, (int(cx - 70), int(cy - 30)), layer)

def draw_gate(d, gx):
    if gx < -200 or gx > W + 200:
        return
    y = GROUND_Y
    d.rectangle([gx - 8, y - 210, gx + 8, y], fill=(93, 68, 38))
    d.rectangle([gx + 122, y - 210, gx + 138, y], fill=(93, 68, 38))
    d.ellipse([gx - 13, y - 242, gx + 143, y - 174], fill=PAL['treeMid'])
    d.rounded_rectangle([gx - 6, y - 176, gx + 136, y - 142], radius=6, fill=(244, 227, 194))
    d.text((gx + 65, y - 159), 'FREEDOM', font=font(True, 20), fill=(46, 74, 42), anchor='mm')

def draw_hud(d, pose):
    d.rounded_rectangle([16, 14, 316, 106], radius=12, fill=(20, 12, 32, 160))
    d.text((30, 24), 'SCORE %d' % pose['score'], font=font(True, 26), fill=PAL['hudText'])
    d.text((30, 58), '%d m  /  1000 m' % pose['distance'], font=font(False, 20), fill=PAL['hudText'])
    d.text((30, 82), 'CORN %d' % pose['corn'], font=font(False, 20), fill=PAL['hudText'])
    d.rounded_rectangle([W - 216, 14, W - 16, 60], radius=12, fill=(20, 12, 32, 160))
    for i in range(3):
        fx = W - 192 + i * 52
        fy = 37
        if i < pose['lives']:
            rot_ellipse(d._image, fx, fy, 9, 16, -28, PAL['turkeyTailTip'])
        else:
            d.ellipse([fx - 9, fy - 16, fx + 9, fy + 16], outline=(255, 233, 184, 102), width=2)
    bar_x, bar_w, bar_y = 16, W - 32, H - 26
    d.rounded_rectangle([bar_x, bar_y, bar_x + bar_w, bar_y + 10], radius=5, fill=(20, 12, 32, 140))
    frac = min(1, pose['distance'] / 1000)
    d.rounded_rectangle([bar_x, bar_y, bar_x + max(10, bar_w * frac), bar_y + 10], radius=5, fill=PAL['hudAccent'])
    d.ellipse([bar_x + bar_w * frac - 6, bar_y - 1, bar_x + bar_w * frac + 6, bar_y + 11], fill=PAL['hudText'])
    d.ellipse([bar_x + bar_w - 6, bar_y - 1, bar_x + bar_w + 6, bar_y + 11], fill=(125, 255, 138))

def draw_title_card(d, t):
    d.rounded_rectangle([240, 118, 1040, 472], radius=18, fill=(24, 10, 36, 184))
    d.text((640, 134), 'GOBBLE DASH', font=font(True, 64), fill=PAL['hudAccent'], anchor='ma')
    d.text((640, 212), 'a Thanksgiving breakout', font=font(True, 28), fill=PAL['hudText'], anchor='ma')
    d.text((640, 266), 'Tom the turkey is on the run. The farmer is right behind him,', font=font(False, 22), fill=PAL['hudText'], anchor='ma')
    d.text((640, 296), "the oven is lit and the carving knives are flying.", font=font(False, 22), fill=PAL['hudText'], anchor='ma')
    d.text((640, 326), 'Reach the forest gate, 1000 m away, and Tom is free.', font=font(False, 22), fill=PAL['hudText'], anchor='ma')
    d.text((640, 380), 'SPACE / CLICK — jump (twice = double jump)      ↓ — slide', font=font(True, 22), fill=(255, 217, 138), anchor='ma')
    d.text((640, 410), '← → — ease off / push on      P — pause', font=font(True, 22), fill=(255, 217, 138), anchor='ma')
    d.text((640, 442), 'press SPACE or click to start', font=font(True, 24), fill=PAL['hudAccent'], anchor='ma')

def draw_end_card(d, pose, t):
    escaped = pose['phase'] == 'escaped'
    d.rounded_rectangle([290, 150, 990, 412], radius=18, fill=(24, 10, 36, 184))
    d.text((640, 170), 'ESCAPED!' if escaped else 'CAUGHT!', font=font(True, 58),
           fill=(125, 255, 138) if escaped else (255, 138, 122), anchor='ma')
    d.text((640, 244),
           'Tom slipped through the forest gate — Thanksgiving is cancelled.' if escaped
           else 'The farmer got him… this time. The oven was already warm.',
           font=font(False, 26), fill=PAL['hudText'], anchor='ma')
    d.text((640, 300), 'Score %d    •    %d m    •    Corn %d' % (pose['score'], pose['distance'], pose['corn']),
           font=font(True, 24), fill=PAL['hudText'], anchor='ma')
    d.text((640, 356), 'press R or click to run again', font=font(True, 24), fill=PAL['hudAccent'], anchor='ma')

# --- poses: same values as game/src/shots.js --------------------------------
POSES = {
    'title': {'phase': 'title', 'travelled': 0, 'distance': 0, 'score': 0, 'corn': 0,
              'lives': 3, 'farmer_gap': 190, 'yoff': 0, 'time': 6.2},
    'play': {'phase': 'playing', 'travelled': 3720, 'distance': 310, 'score': 460, 'corn': 3,
             'lives': 3, 'farmer_gap': 170, 'yoff': 0, 'time': 14.0},
    'chase': {'phase': 'playing', 'travelled': 6840, 'distance': 570, 'score': 890, 'corn': 6,
              'lives': 1, 'farmer_gap': 74, 'yoff': 96, 'time': 25.4},
    'escaped': {'phase': 'escaped', 'travelled': 11720, 'distance': 1000, 'score': 2340, 'corn': 12,
                'lives': 2, 'farmer_gap': 320, 'yoff': 0, 'time': 46.0},
}

def render_pose(name, pose):
    world = build_world(SEED)
    travelled, t = pose['travelled'], pose['time']
    img = Image.new('RGB', (W, H))
    vgrad(img, PAL['skyTop'], PAL['skyMid'], PAL['skyLow'])
    d = ImageDraw.Draw(img, 'RGBA')
    # sun + glow
    sun_x, sun_y = 1010, 168 + math.sin(t * 0.12) * 4
    glow = Image.new('RGBA', (300, 300), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    for r in range(150, 0, -1):
        a = int(90 * (1 - r / 150) ** 2)
        gd.ellipse([150 - r, 150 - r, 150 + r, 150 + r], fill=(255, 217, 138, a))
    img.paste(glow, (int(sun_x - 150), int(sun_y - 150)), glow)
    d = ImageDraw.Draw(img, 'RGBA')
    d.ellipse([sun_x - 46, sun_y - 46, sun_x + 46, sun_y + 46], fill=PAL['sun'])
    for sx, sy in [(90, 60), (210, 36), (330, 84), (470, 48), (640, 70), (780, 40), (1120, 96)]:
        d.ellipse([sx - 2, sy - 2, sx + 2, sy + 2], fill=(255, 244, 214, 200))
    # clouds
    for c in world['clouds']:
        x = ((c['x'] - travelled * 0.25 - c['speed'] * 12) % 1500 + 1500) % 1500 - 110
        d.ellipse([x - 52 * c['s'], c['y'] - 15 * c['s'], x + 52 * c['s'], c['y'] + 15 * c['s']],
                  fill=(255, 226, 196, 190))
        d.ellipse([x + 34 * c['s'] - 36 * c['s'], c['y'] + 5 * c['s'] - 12 * c['s'],
                   x + 34 * c['s'] + 36 * c['s'], c['y'] + 5 * c['s'] + 12 * c['s']],
                  fill=(255, 226, 196, 190))
    # hills
    for factor, col, amp, base in [(0.12, PAL['hillFar'], 42, 150), (0.30, PAL['hillNear'], 26, 74)]:
        pts = [(0, GROUND_Y)]
        for x in range(0, W + 40, 40):
            wx = x + travelled * factor
            y = GROUND_Y - base - math.sin(wx * 0.004) * amp - (math.sin(wx * 0.0013) * 30 if factor < 0.2 else 0)
            pts.append((x, y))
        pts.append((W, GROUND_Y))
        d.polygon(pts, fill=col)
    draw_barn(d, 60 - travelled * 0.55)
    for tr in world['trees']:
        sx = tr['x'] - travelled * (0.45 if tr['far'] else 0.8)
        if -80 < sx < W + 80:
            draw_tree(d, sx, GROUND_Y + 2, tr['s'], tr['kind'], tr['far'])
    draw_gate(d, world['gate']['x'] - travelled)
    # ground
    for y in range(GROUND_Y, H):
        f = (y - GROUND_Y) / (H - GROUND_Y)
        c = lerp(lerp(PAL['groundTop'], PAL['groundDirt'], min(1, f / 0.18)), PAL['groundDark'], max(0, (f - 0.18) / 0.82)) if f > 0.18 else lerp(PAL['groundTop'], PAL['groundDirt'], f / 0.18)
        d.line([(0, y), (W, y)], fill=c)
    off = -(travelled % 130)
    for x in range(int(off), W + 130, 130):
        d.rectangle([x, GROUND_Y - 34, x + 7, GROUND_Y], fill=PAL['fenceWood'])
    d.rectangle([0, GROUND_Y - 30, W, GROUND_Y - 25], fill=PAL['fenceWood'])
    d.rectangle([0, GROUND_Y - 16, W, GROUND_Y - 11], fill=PAL['fenceWood'])
    for tf in world['tufts']:
        sx = tf['x'] - travelled
        if -20 < sx < W + 20:
            gy = GROUND_Y + 8 + tf['y']
            d.line([sx, gy, sx - 4 * tf['s'], gy - 9 * tf['s']], fill=PAL['grassTuft'], width=2)
            d.line([sx, gy, sx + 4 * tf['s'], gy - 10 * tf['s']], fill=PAL['grassTuft'], width=2)
            d.line([sx, gy, sx, gy - 12 * tf['s']], fill=PAL['grassTuft'], width=2)
    # corn
    for c in world['corns']:
        sx = c['x'] - travelled
        if -30 < sx < W + 30:
            draw_corn(d, sx, c['y'], t)
    # obstacles
    for ob in world['obstacles']:
        draw_obstacle(d, img, ob, travelled, t)
    # farmer + turkey
    draw_farmer(d, TURKEY_X - pose['farmer_gap'], GROUND_Y, 2.1, pose['farmer_gap'] < 110)
    draw_turkey(d, img, TURKEY_X, GROUND_Y - pose['yoff'], 2.1, False, pose['yoff'] > 0.5)
    draw_hud(d, pose)
    if pose['phase'] == 'title':
        draw_title_card(d, t)
    elif pose['phase'] in ('escaped', 'caught'):
        draw_end_card(d, pose, t)
    return img

def main():
    os.makedirs(OUT, exist_ok=True)
    for i, name in enumerate(['title', 'play', 'chase', 'escaped'], 1):
        img = render_pose(name, POSES[name])
        path = os.path.join(OUT, '%d-%s.jpg' % (i, name))
        img.save(path, 'JPEG', quality=88)
        size = os.path.getsize(path)
        print('%s %dx%d %d bytes %s' % (path, W, H, size, 'OK' if size <= 262144 else 'TOO BIG'))
        assert size <= 262144, 'screenshot over 256 KiB'

if __name__ == '__main__':
    main()
