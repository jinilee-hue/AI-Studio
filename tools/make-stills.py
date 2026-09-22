#!/usr/bin/env python3
"""Re-encode the cover stills as WebP for the repo.

ffmpeg on this machine is built without libwebp, so Pillow does the encode.
Sources stay in images/_source/; only the light copies are committed.
"""
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMAGES = os.path.join(ROOT, "images")
SOURCE = os.path.join(IMAGES, "_source")
WIDTH = 1280
QUALITY = 82

for season in ("spring", "summer", "fall", "winter"):
    src = os.path.join(SOURCE, season + "_start.png")
    if not os.path.exists(src):
        print("%-8s SKIP (no source)" % season)
        continue
    im = Image.open(src).convert("RGB")
    w, h = im.size
    im = im.resize((WIDTH, round(h * WIDTH / w)), Image.LANCZOS)
    dst = os.path.join(IMAGES, season + "_start.webp")
    im.save(dst, "WEBP", quality=QUALITY, method=6)
    print("%-8s %s  %.0f KB" % (season, im.size, os.path.getsize(dst) / 1024))
