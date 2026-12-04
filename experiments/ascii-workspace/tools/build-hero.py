#!/usr/bin/env python3
"""Build a static text study from the project's own generated hero artwork.

Optional developer dependency: Pillow. This script performs no network access.
The website itself does not need Python or Pillow.
"""
import json
from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parent.parent
with Image.open(root / 'assets/deep-current.jpg') as source:
    image = ImageOps.grayscale(source).crop((source.width // 2, 0, source.width, source.height))
    image = image.resize((90, 32), Image.Resampling.LANCZOS)
    ramp = '  .,:;irsXA253hMHGS#9B&@'
    lines = []
    for y in range(image.height):
        line = ''
        for x in range(image.width):
            level = max(0.0, min(1.0, (image.getpixel((x, y)) - 27) / 165)) ** 0.75
            line += ramp[min(len(ramp) - 1, int(level * len(ramp)))]
        lines.append(line.rstrip())
    art = '\n'.join(lines)
(root / 'hero-art.js').write_text("'use strict';\nwindow.KOVA_HERO_ART = " + json.dumps(art) + ";\n", encoding='utf-8')
