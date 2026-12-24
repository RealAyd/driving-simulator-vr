"""Prepares the CC0 photo textures in public/assets/textures (see its README) from the 1K JPEGs as downloaded.

Usage: python3 -I tools/assets/textures/prepare_textures.py <download dir> <out dir> [name name...]

Each colour map is brought to a set mean colour, that of the real thing in ordinary daylight (worn tarmac is mid grey;
mown verges are olive, not lime), which the procedural textures they replace share (src/world/surfaces.ts,
src/world/sceneryTextures.ts); brick and roof tiles to light grey (the houses' vertex colours tint them, as before). The kerb gets the
block joints the procedural kerb had (every 0.9 m). Colour maps are written as 1024 px WebP, normal maps as 512 px. Requires Pillow and numpy.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)

# name: (colour file, normal file, target mean sRGB 0..255 or grey 0..1 for tinted, mode)
JOBS = {
    'asphalt': ('asphalt_01_diff_1k.jpg', 'asphalt_01_nor_gl_1k.jpg', (110, 110, 109), 'colour'),
    'paving': ('large_square_pattern_01_diff_1k.jpg', 'large_square_pattern_01_nor_gl_1k.jpg', (147, 145, 141), 'colour'),
    'kerb': ('granular_concrete_diff_1k.jpg', 'granular_concrete_nor_gl_1k.jpg', (172, 172, 169), 'colour'),
    'grass': ('Grass004_1K-JPG_Color.jpg', 'Grass004_1K-JPG_NormalGL.jpg', (107, 117, 73), 'colour'),
    'brick': ('red_brick_diff_1k.jpg', 'red_brick_nor_gl_1k.jpg', .85, 'grey'),
    'roof': ('grey_roof_tiles_02_diff_1k.jpg', 'grey_roof_tiles_02_nor_gl_1k.jpg', .83, 'grey'),
}

def load(name):
    img = Image.open(SRC / name).convert('RGB')
    if img.size != (1024, 1024): img = img.resize((1024, 1024), Image.LANCZOS)
    return np.asarray(img, dtype=np.float64)

ONLY = set(sys.argv[3:])
for kind, (colour, normal, target, mode) in JOBS.items():
    if ONLY and kind not in ONLY: continue
    a = load(colour)
    if mode == 'colour':
        mean = a.reshape(-1, 3).mean(0)
        a = a * (np.array(target) / mean)
        if kind == 'asphalt':
            # The photo's aggregate is faint from a driver's seat: its detail doubled about the mean.
            a = target + (a - target) * 2
    else:
        lum = a @ np.array([.2126, .7152, .0722])
        g = lum / lum.mean()
        # Pattern kept, contrast held to about the procedural texture's (sd 0.08), so the vertex colour still decides.
        k = .08 / g.std()
        v = target * (1 + (g - 1) * k)
        a = np.repeat(v[..., None] * 255, 3, axis=2)
    if kind == 'kerb':
        # Joints between 0.9 m kerb blocks: the texture spans 1.8 m (two blocks), so at x = 0 and x = 512.
        for x0 in (0, 512):
            for dx, shade in ((-2, .85), (-1, .7), (0, .62), (1, .7), (2, .85)):
                a[:, (x0 + dx) % 1024] *= shade
    Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8)).save(OUT / f'{kind}.webp', quality=80, method=6)
    # Normal maps at 512 px: a quarter of the memory on a phone's graphics chip, the relief barely different.
    Image.open(SRC / normal).convert('RGB').resize((512, 512), Image.LANCZOS).save(OUT / f'{kind}-normal.webp', quality=85, method=6)
    print(kind, (OUT / f'{kind}.webp').stat().st_size, (OUT / f'{kind}-normal.webp').stat().st_size)
