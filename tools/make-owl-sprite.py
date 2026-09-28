#!/usr/bin/env python3
"""Pack the owl loading sprite sheet into a light WebP for the repo.

The delivered sheet (images/owl-loading/, unzipped from owl_loading.zip) is a
2.6 MB PNG at 322x248 per frame - far more than the loader needs on screen.
Half size still covers a retina tablet at the 161px the box gives it.

    python3 tools/make-owl-sprite.py
"""
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "images", "owl-loading",
                   "sprite-max-px-frames-36-rows-6-cols-6.png")
DST = os.path.join(ROOT, "images", "owl-loading.webp")
SCALE = 0.5
QUALITY = 88

im = Image.open(SRC).convert("RGBA")
w, h = im.size
out = im.resize((round(w * SCALE), round(h * SCALE)), Image.LANCZOS)
out.save(DST, "WEBP", quality=QUALITY, method=6)

cols = rows = 6
print("source %s  %.1f MB" % (im.size, os.path.getsize(SRC) / 1048576))
print("packed %s  %.0f KB" % (out.size, os.path.getsize(DST) / 1024))
print("frame  %dx%d  (%d frames)" % (out.size[0] // cols, out.size[1] // rows,
                                     cols * rows))
