#!/usr/bin/env python3
"""Produce character studies from four locally supplied reference images.

Requires Pillow. Supply the four image paths in order. The source images are
not included; confirm permission before redistributing either originals or
recognizable derivatives. Never uploads files or reads metadata into output.
"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageOps

if len(sys.argv) != 5:
    raise SystemExit('usage: python build-reference-studies.py clouds bridge sea figure')
root = Path(__file__).resolve().parent.parent
matrix = ((0, 8, 2, 10), (12, 4, 14, 6), (3, 11, 1, 9), (15, 7, 13, 5))
studies = []
for index, path in enumerate(sys.argv[1:]):
    with Image.open(path) as source:
        image = ImageOps.exif_transpose(source).convert('L')
        # Character cells are about twice as tall as wide.
        width = 74
        height = max(1, round(image.height / image.width * width * .5))
        image = image.resize((width, height), Image.Resampling.LANCZOS)
        lines = []
        for y in range(height):
            line = ''
            for x in range(width):
                value = image.getpixel((x, y)) / 255
                if index < 2:
                    # Ordered halftone; dark ink on paper.
                    line += '.' if 1 - value > (matrix[y % 4][x % 4] + .5) / 16 else ' '
                else:
                    # Prioritize luminous details in the deep-blue images.
                    light = max(0, min(1, (value - .045) / .74)) ** .8
                    ramp = '  .,:;i+xX#@'
                    line += ramp[min(len(ramp) - 1, int(light * len(ramp)))]
            lines.append(line.rstrip())
        studies.append('\n'.join(lines))
(root / 'reference-studies.js').write_text("'use strict';\nwindow.KOVA_REFERENCE_STUDIES = " + json.dumps(studies) + ";\n", encoding='utf-8')
