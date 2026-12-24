#!/usr/bin/env python3
"""
The leaves and bark of the street trees (public/assets/textures/trees.webp), out of the leaf and bark photos in ez-tree
(https://github.com/dgreenheck/ez-tree, MIT, version 1.1.0: `npm pack @dgreenheck/ez-tree@1.1.0`).

  python3 -I tools/assets/textures/make_trees.py <ez-tree>/src/lib/assets public/assets/textures/trees.webp   (needs pillow, numpy)

One square of four: broad leaves (top left), finer leaves (top right), needles (bottom left), and at the bottom right a
strip of bark and leaves with no gaps (far trees, and hedges). Each leafy one is a whole bough's end: many sprigs one over
another, the ones behind darker, round enough that a card's edges never show. src/world/trees.ts hangs them on its trees.
"""
import sys, math
import numpy as np
from PIL import Image

SIDE = 256
src, out = sys.argv[1:3]
rng = np.random.default_rng(7)
leaf = lambda n: Image.open(f'{src}/leaves/{n}_color.png').convert('RGBA')


def tone(img, colour, strength, light=1.):
    """The photo's own light and dark, with its greens brought towards `colour`."""
    a = np.asarray(img).astype(float); grey = a[..., :3] @ [.3, .59, .11]
    seen = a[..., 3] > 128; mean = grey[seen].mean()
    want = grey[..., None] / mean * np.array(colour, float)
    a[..., :3] = np.clip((a[..., :3] * (1 - strength) + want * strength) * light, 0, 255)
    return Image.fromarray(a.astype('uint8'))


def leaves(sprig, count, size):
    """Leaves with no gaps, which join up with themselves on every side."""
    s = SIDE * 2; card = Image.new('RGBA', (s, s), (34, 44, 22, 255))
    for k in range(count):
        w = int(s * size * rng.uniform(.8, 1.15)); a = np.asarray(sprig.resize((w, w), Image.LANCZOS).rotate(rng.uniform(0, 360), expand=True, resample=Image.BICUBIC)).astype(float)
        a[..., :3] *= .5 + .55 * k / (count - 1); one = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); x, y = rng.uniform(0, s, 2)
        for i in (-1, 0, 1):
            for j in (-1, 0, 1): paste(card, one, int(x - one.width / 2) + i * s, int(y - one.height / 2) + j * s)
    return card.resize((SIDE, SIDE), Image.LANCZOS)


def bough(sprig, count, size, spread):
    """Sprigs one over another, their stems towards the middle: back to front, dark to light."""
    s = SIDE * 2; card = Image.new('RGBA', (s, s))
    for k in range(count):
        turn = k * 137.5 + rng.uniform(-20, 20); light = .5 + .55 * k / (count - 1)
        w = int(s * size * rng.uniform(.85, 1.12)); one = sprig.resize((w, w), Image.LANCZOS)
        a = np.asarray(one).astype(float); a[..., :3] *= light; one = Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
        # (The stem, at the bottom of the photo, near the middle of the card; the tip outwards.)
        far = s * spread * math.sqrt((k + .5) / count); a = math.radians(turn); one = one.rotate(-turn, expand=True, resample=Image.BICUBIC)
        x, y = s / 2 + math.sin(a) * far, s / 2 - math.cos(a) * far
        paste(card, one, int(x - one.width / 2), int(y - one.height / 2))
    return card.resize((SIDE, SIDE), Image.LANCZOS)


def paste(card, one, x, y):
    layer = Image.new('RGBA', card.size); layer.paste(one, (x, y)); card.alpha_composite(layer)


def bleed(img):
    """Clear pixels take the leaves' colour, so that no light or dark line shows round them when seen from far."""
    a = np.asarray(img).astype(float); seen = a[..., 3] > 100; a[~seen, :3] = a[seen, :3].mean(0)
    return Image.fromarray(a.astype('uint8'))


oak, ash = tone(leaf('oak'), (86, 108, 50), .55, .95), tone(leaf('ash'), (98, 122, 60), .55, 1.05)
pine = tone(leaf('pine'), (62, 84, 52), .6, .9)
sheet = Image.new('RGBA', (SIDE * 2, SIDE * 2))
sheet.paste(bleed(bough(oak, 15, .55, .22)), (0, 0))
sheet.paste(bleed(bough(ash, 20, .52, .23)), (SIDE, 0))
sheet.paste(bleed(bough(pine, 13, .56, .2)), (0, SIDE))
# Bark: a photo of oak bark, a strip two metres tall; and leaves with no gaps, over a dark ground.
bark = Image.open(f'{src}/bark/oak_color_1k.jpg').convert('RGB').resize((SIDE // 2, SIDE), Image.LANCZOS)
sheet.paste(bark, (SIDE, SIDE))
sheet.paste(leaves(oak, 70, .34).crop((0, 0, SIDE // 2, SIDE)), (SIDE * 3 // 2, SIDE))
sheet.save(out, quality=82, method=6, exact=True)
